// Runs INSIDE the pinned Playwright container (see scripts/test-visual.mjs):
// serves storybook-static, captures every visual story per theme and mode and
// compares with __screenshots__/ (or rewrites it with --update).
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { chromium } from 'playwright'
import {
  FREEZE_CSS,
  MATRIX,
  actualPath,
  baselinePath,
  same,
  selectStories,
  storyUrl,
} from './lib.mjs'

const root = process.cwd()
const update = process.argv.includes('--update')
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

const ids = selectStories(JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')))
const browser = await chromium.launch()
const failures = []
const written = new Set()

const capture = async (page, id, cell) => {
  await page.goto(storyUrl(base, id, cell), { waitUntil: 'load' })
  await page.waitForSelector('body.sb-show-main', { timeout: 30000 })
  await page.evaluate(() => document.fonts.ready)
  await page.addStyleTag({ content: FREEZE_CSS })
  await page.waitForTimeout(100)
  return page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' })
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
const stale = walk(path.join(root, '__screenshots__')).filter(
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
