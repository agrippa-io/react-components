// Runs INSIDE the pinned Playwright container (see scripts/test-visual.mjs):
// serves storybook-static, captures every visual story per theme and mode and
// compares with __screenshots__/ (or rewrites it with --update).
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { chromium } from 'playwright'
import {
  FREEZE_CSS,
  matrixFrom,
  onlyTheme,
  themeFromArgs,
  actualPath,
  baselinePath,
  same,
  selectStories,
  storyUrl,
  viewportsFrom,
} from './lib.mjs'

const root = process.cwd()
const update = process.argv.includes('--update')
const only = themeFromArgs(process.argv.slice(2))
const dir = path.join(root, 'storybook-static')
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

const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'))
const ids = selectStories(index)
const viewports = viewportsFrom(index)
// A partial repaint after a click rounds anti-aliased corners differently now and then.
const browser = await chromium.launch({ args: ['--disable-partial-raster'] })
// The cells come from the preview itself, which builds its toolbar from the registry.
const probe = await browser.newPage()
await probe.goto(`${base}/iframe.html?id=${ids[0]}&viewMode=story`, { waitUntil: 'load' })
await probe.waitForFunction(
  () => window.__STORYBOOK_PREVIEW__?.storyStoreValue?.projectAnnotations,
  undefined,
  { timeout: 30000 },
)
const ALL = matrixFrom(
  await probe.evaluate(
    () => window.__STORYBOOK_PREVIEW__.storyStoreValue.projectAnnotations.globalTypes,
  ),
)
await probe.close()
if (!ALL.length) throw new Error('visual: the preview lists no theme or mode')
const MATRIX = onlyTheme(ALL, only)
const failures = []
const written = new Set()

const shoot = (page) => page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' })

const capture = async (page, id, cell) => {
  await page.goto(storyUrl(base, id, cell), { waitUntil: 'load' })
  await page.waitForSelector('body.sb-show-main', { timeout: 30000 })
  // A story's play function changes the page: capture it only once that has ended.
  const phase = await page
    .waitForFunction(
      () => {
        const p = window.__STORYBOOK_PREVIEW__?.currentRender?.phase
        return ['completed', 'finished', 'errored', 'aborted'].includes(p) ? p : null
      },
      undefined,
      { timeout: 30000 },
    )
    .then((h) => h.jsonValue())
  if (phase === 'errored' || phase === 'aborted') throw new Error(`the story ${phase}`)
  await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({ content: FREEZE_CSS })
  // An email preview fills its iframe after an async compile: a frame counts once it has content.
  await page.waitForFunction(
    () =>
      [...document.images].every((i) => i.complete) &&
      [...document.querySelectorAll('iframe')].every(
        (f) =>
          f.contentDocument?.readyState === 'complete' && f.contentDocument.body?.childElementCount,
      ),
    undefined,
    { timeout: 30000 },
  )
  // A late redraw must not reach a baseline: keep a capture only when the one before it is the same.
  let last = await shoot(page)
  for (let i = 0; i < 10; i++) {
    await page.waitForTimeout(100)
    const shot = await shoot(page)
    if (same(last, shot)) return shot
    last = shot
  }
  throw new Error("never settles: fix the story or tag it '!visual' with the reason")
}

const jobs = MATRIX.flatMap((cell) => ids.map((id) => ({ cell, id })))
let next = 0
const worker = async () => {
  const context = await browser.newContext({
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC',
  })
  const page = await context.newPage()
  while (next < jobs.length) {
    const { cell, id } = jobs[next++]
    const file = baselinePath(root, cell, id)
    written.add(file)
    try {
      await page.setViewportSize(viewports[id])
      const shot = await capture(page, id, cell)
      if (update) {
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, shot)
      } else if (!fs.existsSync(file)) {
        failures.push(`${cell.theme}/${cell.mode}/${id}: no baseline (run yarn test:visual:update)`)
      } else if (!same(fs.readFileSync(file), shot)) {
        const out = actualPath(root, cell, id)
        fs.mkdirSync(path.dirname(out), { recursive: true })
        fs.writeFileSync(out, shot)
        failures.push(
          `${cell.theme}/${cell.mode}/${id}: differs from baseline (actual: ${path.relative(root, out)})`,
        )
      }
    } catch (e) {
      failures.push(`${cell.theme}/${cell.mode}/${id}: ${e.message.split('\n')[0]}`)
    }
  }
  await context.close()
}
await Promise.all(Array.from({ length: 4 }, worker))
await browser.close()
server.close()

const walk = (d) =>
  fs.existsSync(d)
    ? fs
        .readdirSync(d, { withFileTypes: true })
        .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
    : []
// With --theme only that theme's folder is compared: the others were not captured.
const stale = walk(path.join(root, '__screenshots__', only ?? '')).filter(
  (f) => f.endsWith('.png') && !written.has(f),
)
if (update) {
  for (const f of stale) fs.rmSync(f)
  console.log(`visual: wrote ${jobs.length} baselines, removed ${stale.length} stale`)
} else {
  for (const f of stale)
    failures.push(`${path.relative(root, f)}: baseline has no story (run yarn test:visual:update)`)
  console.log(`visual: ${jobs.length} captures, ${failures.length} failing`)
}
if (failures.length) {
  console.error(failures.sort().join('\n'))
  process.exit(1)
}
