// yarn test:visual [--update] [--theme <id>] [--no-build]: story screenshots (design-system-1 D10).
// Builds Storybook, then captures every story in the pinned Playwright
// container so a laptop and CI agree. Docker not running: skipped with a message.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
// --update and --theme <id> reach the capture script; --no-build stays here.
const passThrough = (a) => {
  const out = a.filter((x) => x === '--update')
  const i = a.findIndex((x) => x === '--theme' || x.startsWith('--theme='))
  if (i >= 0) out.push(...(a[i].includes('=') ? [a[i]] : [a[i], a[i + 1] ?? '']))
  return out
}
const run = (cmd, a, opts = {}) => spawnSync(cmd, a, { stdio: 'inherit', ...opts })

if (spawnSync('docker', ['info'], { stdio: 'ignore' }).status !== 0) {
  console.warn('visual: Docker is not running, story screenshots skipped (no ci-ok from ci-local).')
  process.exit(0)
}

// The container image is the installed playwright version, so the browser matches the library.
const version = JSON.parse(fs.readFileSync('node_modules/playwright/package.json', 'utf8')).version
const image = process.env.VISUAL_IMAGE ?? `mcr.microsoft.com/playwright:v${version}-noble`

if (!args.includes('--no-build')) {
  if (run('yarn', ['-s', 'build:storybook']).status !== 0) process.exit(1)
}

// A node_modules made of links into a shared install (a worktree) needs that install mounted at its own path.
const shared = path.resolve(fs.realpathSync('node_modules/playwright'), '..')
const extra = shared === path.resolve('node_modules') ? [] : ['-v', `${shared}:${shared}:ro`]

const res = run('docker', [
  'run',
  '--rm',
  '--ipc=host',
  '-v',
  `${process.cwd()}:/work`,
  ...extra,
  '-w',
  '/work',
  '-e',
  'TZ=UTC',
  image,
  'node',
  'scripts/visual/capture.mjs',
  ...passThrough(args),
])
process.exit(res.status ?? 1)
