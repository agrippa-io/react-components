// Writes src/theme/epic-tracker/createAppTheme.snapshot.json (design-system-1 3.4):
// the serialisable part of the Epic Tracker's createAppTheme output, light and dark,
// taken from the tracker's tokens.ts and theme.ts at origin/develop. The test compares
// the epic-tracker definition with the file, so the library does not depend on the tracker.
//
//   node scripts/snapshot-epic-tracker-theme.mjs [path to the react-epic-tracker checkout]
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tracker = resolve(process.argv[2] ?? join(root, '../react-epic-tracker'))
const show = (file) =>
  execFileSync('git', ['-C', tracker, 'show', `origin/develop:src/theme/${file}`], {
    encoding: 'utf8',
  })

const dir = mkdtempSync(join(root, '.tracker-theme-'))
mkdirSync(join(dir, 'src/theme'), { recursive: true })
writeFileSync(join(dir, 'src/theme/tokens.ts'), show('tokens.ts'))
writeFileSync(
  join(dir, 'src/theme/theme.ts'),
  show('theme.ts').replace("'src/theme/tokens'", "'./tokens'"),
)
writeFileSync(
  join(dir, 'run.ts'),
  `import { createAppTheme } from './src/theme/theme'
const out = {}
for (const mode of ['light', 'dark'] as const) out[mode] = JSON.parse(JSON.stringify(createAppTheme(mode)))
console.log(JSON.stringify(out))
`,
)
let json
try {
  json = execFileSync(join(root, 'node_modules/.bin/vite-node'), [join(dir, 'run.ts')], {
    encoding: 'utf8',
    cwd: dir,
  })
} finally {
  rmSync(dir, { recursive: true, force: true })
}
const theme = JSON.parse(json.slice(json.indexOf('{')))
const keep = ['palette', 'shape', 'typography', 'components', 'report']
const snapshot = Object.fromEntries(
  Object.entries(theme).map(([mode, t]) => [mode, Object.fromEntries(keep.map((k) => [k, t[k]]))]),
)
writeFileSync(
  join(root, 'src/theme/epic-tracker/createAppTheme.snapshot.json'),
  JSON.stringify(snapshot, null, 2) + '\n',
)
console.log('written')
