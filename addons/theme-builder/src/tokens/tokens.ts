import { createDesignTheme, getThemeDefinition } from '../../../../src/theme'
import type { JsonValue, ThemeTokens } from '../../../../src/theme/definition'
import { resolveDraft } from '../draft'
import type { Draft, Mode, Path } from '../draft'
import { parseColour } from '../fields'

// The Tokens tab's model (theme-builder-1 2.5): which editable values the tokens
// of a theme have, and what kind of field each one gets. Pure; no React.

export type TokenKind = 'colour' | 'number' | 'font' | 'text'

export interface TokenLeaf {
  /** Path in a mode's patch, starting with `tokens`. */
  path: Path
  label: string
  kind: TokenKind
  /** The base theme's value, if it has one. */
  base?: JsonValue
}

export interface TokenGroup {
  id: string
  title: string
  leaves: TokenLeaf[]
}

/** The groups the schema names, in the order they are shown; any other group is a named-colour group. */
export const KNOWN_GROUPS: Record<string, string> = {
  status: 'Status tones',
  chart: 'Chart colours',
  surface: 'Surfaces',
  line: 'Lines',
  font: 'Font stacks',
  size: 'Sizes',
  layout: 'Layout',
}

/** Fields every status tone offers, even when the base sets only `main`. */
export const TONE_FIELDS = ['main', 'contrastText', 'background', 'border'] as const

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** The base theme's tokens for a mode: the draft's base with no patch. */
export const baseTokens = (draft: Draft, mode: Mode): ThemeTokens => {
  try {
    const bare = { ...draft, patch: { light: {}, dark: {} } }
    return createDesignTheme(resolveDraft(bare), mode, { resolve: getThemeDefinition }).tokens
  } catch {
    return {}
  }
}

/** What a value of a group is: by group first, then by what the value looks like. */
export const kindOf = (group: string, value: unknown): TokenKind => {
  if (group === 'font') return 'font'
  if (group === 'layout' || group === 'size') return 'number'
  if (typeof value === 'number') return 'number'
  if (typeof value === 'string' && parseColour(value)) return 'colour'
  return group === 'chart' || group === 'surface' || group === 'line' ? 'colour' : 'text'
}

const walk = (group: string, value: unknown, path: Path, rel: string[], out: TokenLeaf[]) => {
  if (isObject(value)) {
    for (const [k, v] of Object.entries(value)) walk(group, v, [...path, k], [...rel, k], out)
  } else if (typeof value === 'string' || typeof value === 'number') {
    out.push({ path, label: rel.join(' '), kind: kindOf(group, value), base: value })
  }
}

const union = (a: unknown, b: unknown): Record<string, unknown> => ({
  ...(isObject(a) ? a : {}),
  ...(isObject(b) ? b : {}),
})

/** Merge the patch's values into the base's so a value the patch adds gets a field too. */
const merged = (base: unknown, patch: unknown): unknown => {
  if (isObject(base) || isObject(patch)) {
    const out: Record<string, unknown> = {}
    for (const k of Object.keys(union(base, patch))) {
      out[k] = merged(isObject(base) ? base[k] : undefined, isObject(patch) ? patch[k] : undefined)
    }
    return out
  }
  return patch === undefined ? base : patch
}

/** Every editable token of the draft in a mode, grouped. Chart colours are edited as one list, not here. */
export const tokenGroups = (draft: Draft, mode: Mode): TokenGroup[] => {
  const base = baseTokens(draft, mode) as Record<string, unknown>
  const patch = (draft.patch[mode].tokens ?? {}) as Record<string, unknown>
  const names = [
    ...Object.keys(KNOWN_GROUPS).filter((g) => g in base || g in patch || g === 'status'),
    ...Object.keys(union(base, patch)).filter((g) => !(g in KNOWN_GROUPS)),
  ]
  return names
    .filter((g) => g !== 'chart')
    .map((g) => {
      const leaves: TokenLeaf[] = []
      const baseOnly = base[g]
      const shown = merged(baseOnly, patch[g])
      if (g === 'status') {
        // Each tone always offers its four fields.
        for (const tone of Object.keys(isObject(shown) ? shown : {})) {
          for (const f of TONE_FIELDS) {
            const b = isObject(baseOnly) && isObject(baseOnly[tone]) ? baseOnly[tone][f] : undefined
            leaves.push({
              path: ['tokens', g, tone, f],
              label: `${tone} ${f}`,
              kind: 'colour',
              base: b as JsonValue | undefined,
            })
          }
        }
      } else {
        walk(g, shown, ['tokens', g], [], leaves)
        // `walk` reports the merged value as base; restore the true base.
        for (const leaf of leaves) leaf.base = pick(baseOnly, leaf.path.slice(2))
      }
      return { id: g, title: KNOWN_GROUPS[g] ?? `Named colours: ${g}`, leaves }
    })
}

const pick = (node: unknown, rest: Path): JsonValue | undefined => {
  let cur = node
  for (const seg of rest) cur = isObject(cur) ? cur[seg] : undefined
  return cur as JsonValue | undefined
}

/** The chart colours in the current mode: the patch's list, else the base's. */
export const chartColours = (draft: Draft, mode: Mode): string[] => {
  const patched = draft.patch[mode].tokens?.chart
  return patched ?? baseTokens(draft, mode).chart ?? []
}
