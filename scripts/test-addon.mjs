// yarn test:addon [--no-build]: the Theme addon in a real browser (theme-builder-1 5.1).
// Serves the built Storybook (storybook-static) and drives it with Playwright: open the
// Theme panel, edit a colour and see a story's computed style change, undo, share link,
// export and import. Builds first unless --no-build. Runs on the host (ci:local installs chromium).
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { chromium } from 'playwright'

if (!process.argv.includes('--no-build')) {
  if (spawnSync('yarn', ['-s', 'build:storybook'], { stdio: 'inherit' }).status !== 0)
    process.exit(1)
}

const dir = path.join(process.cwd(), 'storybook-static')
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
}
const server = http.createServer((req, res) => {
  const file = path.join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`
const STORY = 'themes-sheet-atoms--default'
const NEW = '#12ab34'
const NEW_RGB = 'rgb(18, 171, 52)'

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } })
const results = []
const step = async (name, fn) => {
  try {
    await fn()
    results.push([name, true])
    console.log(`ok   ${name}`)
  } catch (e) {
    results.push([name, false])
    console.log(`FAIL ${name}\n${e.message}`)
  }
}

/** Opens the manager on the atoms sheet with the Theme panel selected. */
const open = async (hash = '') => {
  const page = await context.newPage()
  await page.goto(`${base}/index.html?path=/story/${STORY}${hash}`)
  await page.getByRole('tab', { name: 'Theme' }).click({ timeout: 30000 })
  await page.getByTestId('theme-builder-panel').waitFor()
  return page
}
/** The computed background of the user avatar on the sheet: it is drawn in palette.primary.main. */
const avatarColour = (page) =>
  page
    .frameLocator('#storybook-preview-iframe')
    .getByText('AL', { exact: true })
    .first()
    .evaluate((e) => getComputedStyle(e.closest('.MuiAvatar-root') ?? e).backgroundColor)
const mainValue = (page) =>
  page.getByTestId('palette-primary').getByLabel('Main value', { exact: true })
const poll = async (read, expected) => {
  const until = Date.now() + 10000
  let got
  while (Date.now() < until) {
    got = await read()
    if (got === expected) return
    await new Promise((r) => setTimeout(r, 100))
  }
  assert.equal(got, expected)
}

let page
let original
await step('the Theme panel opens with the palette editor', async () => {
  page = await open()
  await page.getByTestId('palette-editor').waitFor()
  original = await avatarColour(page)
  assert.notEqual(original, NEW_RGB)
})

await step('editing the primary colour redraws the story', async () => {
  await mainValue(page).fill(NEW)
  await poll(() => avatarColour(page), NEW_RGB)
  assert.equal(await page.getByRole('button', { name: 'Undo' }).isEnabled(), true)
})

await step('undo brings the story back', async () => {
  await page.getByRole('button', { name: 'Undo' }).click()
  await poll(() => avatarColour(page), original)
  await page.getByRole('button', { name: 'Redo' }).click()
  await poll(() => avatarColour(page), NEW_RGB)
})

let link
await step('share makes a link that carries the draft', async () => {
  await page.getByTestId('theme-builder-panel').getByRole('button', { name: 'Share' }).click()
  link = await page.getByLabel('Share link').inputValue()
  assert.match(link, /#theme-draft=/)
})

let exported
await step('export JSON downloads the draft', async () => {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export JSON' }).click(),
  ])
  exported = await download.createReadStream().then(async (s) => {
    const chunks = []
    for await (const c of s) chunks.push(c)
    return Buffer.concat(chunks).toString('utf8')
  })
  assert.match(download.suggestedFilename(), /\.json$/)
  assert.ok(JSON.parse(exported))
  assert.ok(exported.toLowerCase().includes(NEW))
})

await step('the share link opens the same draft in a new page', async () => {
  const fresh = await context.newPage()
  await fresh.goto(link)
  await fresh.getByRole('tab', { name: 'Theme' }).click({ timeout: 30000 })
  await fresh.getByTestId('theme-builder-panel').waitFor()
  await poll(() => avatarColour(fresh), NEW_RGB)
  await fresh.close()
})

await step('import JSON loads a definition as the draft', async () => {
  const other = await open()
  await poll(() => avatarColour(other), NEW_RGB).catch(() => {})
  await other
    .getByRole('button', { name: 'Reset' })
    .click()
    .catch(() => {})
  const file = JSON.parse(exported)
  const text = JSON.stringify(file).replace(new RegExp(NEW, 'gi'), '#ab1234')
  await other.getByLabel('Import file').setInputFiles({
    name: 'theme.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  })
  await poll(() => avatarColour(other), 'rgb(171, 18, 52)')
  await other.close()
})

await browser.close()
server.close()
const failed = results.filter(([, ok]) => !ok)
console.log(`${results.length - failed.length}/${results.length} addon browser checks passed`)
process.exit(failed.length ? 1 : 0)
