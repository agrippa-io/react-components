// Token usage map (theme-builder-1 3.5, D11): a static scan of src/ for the theme keys each
// file reads. Writes addons/theme-builder/token-usage.json. Static and approximate: direct reads
// (`theme.palette.primary.main`, `theme.tokens.status.ok`) and sx string paths
// (`color: 'primary.main'`). A computed path is listed under `dynamic` for the file, not guessed.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const OUTPUT = 'addons/theme-builder/token-usage.json'

const PALETTE_GROUPS =
  'primary|secondary|error|warning|info|success|text|background|action|grey|common|divider'
const SX_KEYS =
  'color|bgcolor|backgroundColor|borderColor|borderTopColor|borderBottomColor|borderLeftColor|borderRightColor|outlineColor|fill|stroke|caretColor'

const DIRECT = /\btheme\.(palette|tokens)((?:\.[A-Za-z_]\w*)+)/g
const COMPUTED = /\btheme\.(?:palette|tokens)(?:\[|\.\w+\[|\.\$\{)/
const SX = new RegExp(
  `\\b(?:${SX_KEYS})\\s*[:=]\\s*\\{?\\s*['"\`]((?:${PALETTE_GROUPS})(?:\\.\\w+)*)['"\`]`,
  'g',
)

const isSource = (f) =>
  /\.(ts|tsx)$/.test(f) && !/\.(test|story|stories)\.(ts|tsx)$/.test(f) && !f.endsWith('.d.ts')

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    return e.isDirectory() ? walk(p) : [p]
  })

/** The theme keys one source text reads, and whether it also reads one by a computed path. */
export const scanSource = (text) => {
  const reads = new Set()
  for (const m of text.matchAll(DIRECT)) {
    // A method on the palette (`getContrastText`) is not a value the theme holds.
    const parts = m[2].slice(1).split('.')
    if (m[1] === 'palette' && /^(getContrastText|augmentColor)$/.test(parts[0])) continue
    reads.add(`${m[1]}.${parts.join('.')}`)
  }
  for (const m of text.matchAll(SX)) reads.add(`palette.${m[1]}`)
  return { reads: [...reads], dynamic: COMPUTED.test(text) }
}

/** Scan every library source file under `dir` (default `src`). */
export const scan = (base = root, dir = 'src') => {
  const usage = {}
  const dynamic = []
  const files = walk(path.join(base, dir))
    .filter(isSource)
    .map((f) => path.relative(base, f).split(path.sep).join('/'))
    .sort()
  for (const file of files) {
    const text = fs.readFileSync(path.join(base, file), 'utf8')
    const { reads, dynamic: dyn } = scanSource(text)
    for (const key of reads) (usage[key] ??= []).push(file)
    if (dyn) dynamic.push(file)
  }
  const sorted = Object.fromEntries(
    Object.keys(usage)
      .sort()
      .map((k) => [k, usage[k]]),
  )
  return { usage: sorted, dynamic }
}

export const write = (base = root) => {
  const out = path.join(base, OUTPUT)
  fs.writeFileSync(out, `${JSON.stringify(scan(base), null, 2)}\n`)
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = write()
  const { usage, dynamic } = scan()
  console.log(
    `${path.relative(root, out)}: ${Object.keys(usage).length} keys, ${dynamic.length} files with a computed path`,
  )
}
