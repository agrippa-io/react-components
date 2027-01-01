// yarn docs:screenshots [--no-build]: the pictures of the designer guide (theme-builder-1 5.4).
// Serves the built Storybook and drives it as the guide tells a designer to, saving a PNG at each
// step to docs/theme-builder/. Run it again after the panel changes; the guide uses the files.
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
const out = path.join(process.cwd(), 'docs', 'theme-builder')
fs.mkdirSync(out, { recursive: true })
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

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } })
const page = await context.newPage()
const shot = async (name) => {
  await page.waitForTimeout(400)
  await page.screenshot({ path: path.join(out, `${name}.png`) })
  console.log(`saved docs/theme-builder/${name}.png`)
}

await page.goto(`${base}/index.html?path=/story/themes-sheet-atoms--default`)
await page.getByRole('tab', { name: 'Theme' }).click({ timeout: 30000 })
await page.getByTestId('theme-builder-panel').waitFor()
await page.getByTestId('palette-editor').waitFor()
await shot('1-open-panel')

await page.getByTestId('palette-primary').getByLabel('Main value', { exact: true }).fill('#12ab34')
await shot('2-change-colour')

await page.getByRole('button', { name: 'New from…' }).click()
await page.getByLabel('Name', { exact: true }).fill('Acme')
await shot('3-new-theme')
await page.getByRole('button', { name: 'Start' }).click()
await page.getByTestId('palette-primary').getByLabel('Main value', { exact: true }).fill('#7a3cff')
await shot('4-new-theme-edited')

await page.getByTestId('theme-builder-panel').getByRole('button', { name: 'Share' }).click()
await page.getByLabel('Share link').waitFor()
await shot('5-share')

await page.getByRole('button', { name: 'Drafts' }).click()
await shot('6-drafts')

await browser.close()
server.close()
