import type { JsonValue } from '../../../../src/theme/definition'
import { getThemeDefinition } from '../../../../src/theme/registry'
import { resolveDesignMode } from '../../../../src/theme/create'
import { resolveDraft, setValue } from '../draft'
import type { Draft, Mode, Path } from '../draft'
import type { RawIssue } from '../raw'

// Design-tool interchange (theme-builder-1 fu-8): the theme definition as W3C design tokens
// (DTCG JSON, one set per mode) and as Figma variables (one collection, a mode per theme mode),
// and both read back onto a draft. Only what a token can hold is exchanged: the palette,
// typography, shape, spacing and the `tokens` groups (leaf strings and numbers). Component
// overrides stay in the definition.

const MODES: Mode[] = ['light', 'dark']
/** The parts of a mode that travel: MUI keys whose leaves are plain values, and the custom tokens. */
const ROOTS: Path[] = [
  ['mui', 'palette'],
  ['mui', 'typography'],
  ['mui', 'shape'],
  ['mui', 'spacing'],
  ['tokens'],
]

export interface Leaf {
  path: Path
  value: string | number
}

export interface FigmaColor {
  r: number
  g: number
  b: number
  a: number
}
export type FigmaValue = FigmaColor | number | string
export interface FigmaVariable {
  name: string
  resolvedType: 'COLOR' | 'FLOAT' | 'STRING'
  valuesByMode: Record<string, FigmaValue>
}
export interface FigmaCollection {
  name: string
  modes: Mode[]
  variables: FigmaVariable[]
}

const at = (value: unknown, path: Path): unknown =>
  path.reduce<unknown>(
    (v, k) => (v !== null && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined),
    value,
  )

const walk = (value: unknown, path: Path, out: Leaf[]): void => {
  if (typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value))) {
    out.push({ path, value })
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => walk(v, [...path, i], out))
  } else if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) walk(v, [...path, k], out)
  }
}

/** The leaves of one mode, with everything the draft extends merged under it, that a token can hold. */
export const leavesOf = (draft: Draft, mode: Mode): Leaf[] => {
  const def = resolveDesignMode(resolveDraft(draft), mode, { resolve: getThemeDefinition })
  const out: Leaf[] = []
  for (const root of ROOTS) walk(at(def, root), root, out)
  return out
}

/** Parse `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()` or `rgba()` into 0..1 channels; other colours are `null`. */
export const parseColor = (text: string): FigmaColor | null => {
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(text.trim())
  if (hex) {
    let h = hex[1]
    if (h.length <= 4) h = [...h].map((c) => c + c).join('')
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16) / 255
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 }
  }
  const fn = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)$/i.exec(
    text.trim(),
  )
  if (fn) return { r: +fn[1] / 255, g: +fn[2] / 255, b: +fn[3] / 255, a: fn[4] ? +fn[4] : 1 }
  return null
}

const hex2 = (n: number) =>
  Math.round(Math.min(1, Math.max(0, n)) * 255)
    .toString(16)
    .padStart(2, '0')

/** A colour as `#rrggbb` (`#rrggbbaa` when not opaque). */
export const formatColor = (c: FigmaColor): string =>
  `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}${c.a < 1 ? hex2(c.a) : ''}`

const isFontFamily = (path: Path) => {
  const last = String(path[path.length - 1])
  return last === 'fontFamily' || (path[0] === 'tokens' && path[1] === 'font')
}

const setAt = (root: Record<string, unknown>, path: Path, leaf: unknown): void => {
  let node = root
  path.slice(0, -1).forEach((k) => {
    node = (node[String(k)] ??= {}) as Record<string, unknown>
  })
  node[String(path[path.length - 1])] = leaf
}

/** The draft as W3C design tokens: a set per mode (`light`, `dark`), tokens named by their definition path. */
export const exportDtcg = (draft: Draft): string => {
  const sets: Record<string, unknown> = {}
  for (const mode of MODES) {
    const set: Record<string, unknown> = {}
    for (const { path, value } of leavesOf(draft, mode)) {
      const type =
        typeof value === 'number'
          ? 'number'
          : parseColor(value)
            ? 'color'
            : isFontFamily(path)
              ? 'fontFamily'
              : undefined
      setAt(set, path, type ? { $type: type, $value: value } : { $value: value })
    }
    sets[mode] = set
  }
  return `${JSON.stringify(sets, null, 2)}\n`
}

/** The draft as one Figma variable collection: a variable per token (`a/b/c`), a value per mode. */
export const toFigma = (draft: Draft): FigmaCollection => {
  const byName = new Map<string, FigmaVariable>()
  for (const mode of MODES) {
    for (const { path, value } of leavesOf(draft, mode)) {
      const name = path.join('/')
      const color = typeof value === 'string' ? parseColor(value) : null
      const v: FigmaValue = color ?? value
      const found = byName.get(name)
      if (found) found.valuesByMode[mode] = v
      else
        byName.set(name, {
          name,
          resolvedType: color ? 'COLOR' : typeof value === 'number' ? 'FLOAT' : 'STRING',
          valuesByMode: { [mode]: v },
        })
    }
  }
  return { name: draft.name, modes: MODES, variables: [...byName.values()] }
}

export const exportFigma = (draft: Draft): string => `${JSON.stringify(toFigma(draft), null, 2)}\n`

export type TokensResult =
  | { ok: true; draft: Draft; applied: number }
  | { ok: false; issues: RawIssue[] }

const fail = (path: string, message: string): TokensResult => ({
  ok: false,
  issues: [{ path, message }],
})

const isObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v)

/** Collect the tokens of a DTCG set as leaves, resolving `{a.b}` aliases inside the set. */
const dtcgLeaves = (set: Record<string, unknown>, issues: RawIssue[], prefix: string): Leaf[] => {
  const out: Leaf[] = []
  const find = (ref: string): unknown => {
    const node = at(set, ref.split('.')) as Record<string, unknown> | undefined
    return isObject(node) ? node.$value : undefined
  }
  const visit = (node: unknown, path: Path) => {
    if (!isObject(node)) return
    if ('$value' in node) {
      let value = node.$value
      const alias = typeof value === 'string' ? /^\{([^{}]+)\}$/.exec(value) : null
      if (alias) value = find(alias[1])
      if (typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value)))
        out.push({ path: path.map((k) => (/^\d+$/.test(String(k)) ? Number(k) : k)), value })
      else issues.push({ path: `${prefix}.${path.join('.')}`, message: 'Unsupported token value' })
      return
    }
    for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) visit(v, [...path, k])
  }
  visit(set, [])
  return out
}

const allowed = (path: Path): boolean =>
  ROOTS.some((r) => r.every((k, i) => path[i] === k)) && path.length > 1

const apply = (draft: Draft, mode: Mode, leaves: Leaf[], issues: RawIssue[], prefix: string) => {
  let next = draft
  let applied = 0
  for (const { path, value } of leaves) {
    if (!allowed(path)) {
      issues.push({ path: `${prefix}.${path.join('.')}`, message: 'Not a theme token' })
      continue
    }
    next = setValue(next, mode, path, value as JsonValue)
    applied += 1
  }
  return { next, applied }
}

/** Read W3C design tokens (a `light` and/or `dark` set) onto the draft. Problems are returned; nothing is applied on one. */
export const importDtcg = (text: string, draft: Draft): TokensResult => {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch (e) {
    return fail('', (e as Error).message)
  }
  if (!isObject(json) || !MODES.some((m) => isObject(json[m])))
    return fail('', 'Expected a "light" and/or "dark" token set')
  const issues: RawIssue[] = []
  let next = draft
  let applied = 0
  for (const mode of MODES) {
    const set = json[mode]
    if (!isObject(set)) continue
    const r = apply(next, mode, dtcgLeaves(set, issues, mode), issues, mode)
    next = r.next
    applied += r.applied
  }
  return issues.length > 0 ? { ok: false, issues } : { ok: true, draft: next, applied }
}

/** Read a Figma variable collection (as `exportFigma` writes it) onto the draft. */
export const importFigma = (text: string, draft: Draft): TokensResult => {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch (e) {
    return fail('', (e as Error).message)
  }
  if (!isObject(json) || !Array.isArray(json.variables))
    return fail('variables', 'Expected a Figma variable collection')
  const issues: RawIssue[] = []
  let next = draft
  let applied = 0
  json.variables.forEach((raw: unknown, i) => {
    if (!isObject(raw) || typeof raw.name !== 'string' || !isObject(raw.valuesByMode)) {
      issues.push({ path: `variables.${i}`, message: 'Expected a name and valuesByMode' })
      return
    }
    const path = raw.name.split('/').map((k) => (/^\d+$/.test(k) ? Number(k) : k))
    for (const mode of MODES) {
      const v = raw.valuesByMode[mode]
      if (v === undefined) continue
      let value: string | number | undefined
      if (typeof v === 'string' || typeof v === 'number') value = v
      else if (isObject(v) && typeof v.r === 'number')
        value = formatColor({ r: v.r, g: Number(v.g), b: Number(v.b), a: Number(v.a ?? 1) })
      if (value === undefined) {
        issues.push({ path: `${raw.name}.${mode}`, message: 'Unsupported variable value' })
        continue
      }
      const r = apply(next, mode, [{ path, value }], issues, mode)
      next = r.next
      applied += r.applied
    }
  })
  return issues.length > 0 ? { ok: false, issues } : { ok: true, draft: next, applied }
}

export type TokenFormat = 'dtcg' | 'figma'

export const exportTokensFile = (draft: Draft, format: TokenFormat) =>
  format === 'dtcg'
    ? { filename: `${draft.id}.tokens.json`, mime: 'application/json', text: exportDtcg(draft) }
    : { filename: `${draft.id}.figma.json`, mime: 'application/json', text: exportFigma(draft) }

/** Import either format: a file with `variables` is Figma, anything else W3C tokens. */
export const importTokens = (text: string, draft: Draft): TokensResult =>
  /"variables"\s*:/.test(text) ? importFigma(text, draft) : importDtcg(text, draft)
