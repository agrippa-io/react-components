import { createTheme, type Theme } from '@mui/material/styles'

import {
  type JsonValue,
  type ThemeDefinition,
  type ThemeModeDefinition,
  type ThemeTokens,
} from '../definition'

// createDesignTheme (design-system-1 3.2, D6/D7): a ThemeDefinition and a mode
// become a MUI theme with `theme.tokens` (and its alias `theme.report`).

declare module '@mui/material/styles' {
  interface Theme {
    /** The design tokens of the theme and mode: status tones, chart colours, surfaces, lines, fonts, sizes. */
    tokens: ThemeTokens
    /** Alias of `tokens` (D7): the Epic Tracker's name for it. Same object. */
    report: ThemeTokens
  }
}

export type DesignThemeMode = 'light' | 'dark'

export interface CreateDesignThemeOptions {
  /** Finds the definition an `extends` names. Required when the definition extends one. */
  resolve?: (id: string) => ThemeDefinition | undefined
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Deep merge: objects merge key by key, anything else (arrays too) from `over` replaces. Inputs are not changed. */
export const mergeDeep = <T>(base: T, over: unknown): T => {
  if (over === undefined) return base
  if (!isPlainObject(base) || !isPlainObject(over)) return structuredClone(over) as T
  const out: Record<string, unknown> = { ...base }
  for (const [key, value] of Object.entries(over)) {
    out[key] = key in out ? mergeDeep(out[key], value) : structuredClone(value)
  }
  return out as T
}

const REFERENCE = /^\{\s*([\w.]+(?:\(\s*-?[\d.]+\s*\))?)\s*\}$/

/** The value a reference names in `theme` (`palette.primary.main`, `spacing(2)`), or undefined when it names nothing. */
const lookupReference = (theme: Theme, ref: string): string | number | undefined => {
  const call = /^spacing\(\s*(-?[\d.]+)\s*\)$/.exec(ref)
  if (call) return theme.spacing(Number(call[1]))
  let node: unknown = theme
  for (const part of ref.split('.')) {
    if (!isPlainObject(node) || !(part in node)) return undefined
    node = node[part]
  }
  return typeof node === 'string' || typeof node === 'number' ? node : undefined
}

/**
 * Replace every string that is exactly `{palette.primary.main}` or `{spacing(2)}` with the theme's
 * value. JSON cannot hold a `styleOverrides` callback; this is the stored form of one. An unknown
 * reference is left as written.
 */
export const resolveReferences = <T>(value: T, theme: Theme): T => {
  if (typeof value === 'string') {
    const ref = REFERENCE.exec(value)
    return ((ref && lookupReference(theme, ref[1])) ?? value) as T
  }
  if (Array.isArray(value)) return value.map((v) => resolveReferences(v, theme)) as T
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, resolveReferences(v, theme)]),
    ) as T
  }
  return value
}

/** The definitions from the root of the `extends` chain to `definition`; throws on a cycle or an unknown id. */
const chainOf = (
  definition: ThemeDefinition,
  resolve: CreateDesignThemeOptions['resolve'],
): ThemeDefinition[] => {
  const chain = [definition]
  const seen = new Set([definition.id])
  let current = definition
  while (current.extends) {
    const parent = resolve?.(current.extends)
    if (!parent) {
      throw new Error(`Theme "${current.id}" extends "${current.extends}", which is not registered`)
    }
    if (seen.has(parent.id)) {
      throw new Error(`Theme "${definition.id}" has an extends cycle through "${parent.id}"`)
    }
    seen.add(parent.id)
    chain.unshift(parent)
    current = parent
  }
  return chain
}

/** One mode of a definition with everything it extends merged under it. */
export const resolveDesignMode = (
  definition: ThemeDefinition,
  mode: DesignThemeMode,
  options: CreateDesignThemeOptions = {},
): ThemeModeDefinition =>
  chainOf(definition, options.resolve).reduce<ThemeModeDefinition>(
    (acc, d) => mergeDeep(acc, d.modes[mode] as JsonValue),
    {},
  )

/** Build the MUI theme of a definition in one mode. `theme.tokens` and `theme.report` are the resolved tokens. */
export const createDesignTheme = (
  definition: ThemeDefinition,
  mode: DesignThemeMode,
  options: CreateDesignThemeOptions = {},
): Theme => {
  const resolved = resolveDesignMode(definition, mode, options)
  const tokens: ThemeTokens = resolved.tokens ?? {}
  const theme = createTheme({
    ...resolved.mui,
    palette: { ...resolved.mui?.palette, mode },
  })
  if (theme.components) theme.components = resolveReferences(theme.components, theme)
  // Set after createTheme, which deep-clones unknown keys: tokens and report stay one object.
  theme.tokens = tokens
  theme.report = tokens
  return theme
}
