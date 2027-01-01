// Pure model of the palette editor: the colour groups, the effective palette of a draft, and contrast.
import { createDesignTheme, getThemeDefinition } from '../../../../../src/theme'
import { parseColour } from '../../fields/colour'
import type { Rgb } from '../../fields/colour'
import { resolveDraft } from '../../draft'
import type { Draft, Mode } from '../../draft'

/** The intents with a main colour; light, dark and contrastText derive from it (D6). */
export const INTENTS = ['primary', 'secondary', 'error', 'warning', 'info', 'success'] as const
export const DERIVED = ['light', 'dark', 'contrastText'] as const

export interface Group {
  id: string
  title: string
  keys: string[]
}

/** The plain groups: each key is a colour at `palette.<group>.<key>`. */
export const GROUPS: Group[] = [
  { id: 'background', title: 'Background', keys: ['default', 'paper'] },
  { id: 'text', title: 'Text', keys: ['primary', 'secondary', 'disabled'] },
  {
    id: 'action',
    title: 'Action',
    keys: ['active', 'hover', 'selected', 'disabled', 'disabledBackground'],
  },
]

export type PaletteValues = Record<string, Record<string, string> | string | undefined>

const AA = 4.5

/** The palette a draft builds in one mode (derived colours included); `null` when it does not build. */
export const effectivePalette = (draft: Draft, mode: Mode): PaletteValues | null => {
  try {
    const definition = resolveDraft(draft)
    return createDesignTheme(definition, mode, { resolve: getThemeDefinition })
      .palette as unknown as PaletteValues
  } catch {
    return null
  }
}

/** The palette of the draft's base theme alone, in one mode. */
export const basePalette = (draft: Draft, mode: Mode): PaletteValues | null => {
  const base = getThemeDefinition(draft.base)
  if (!base) return null
  return createDesignTheme(base, mode, { resolve: getThemeDefinition })
    .palette as unknown as PaletteValues
}

/** One colour of a palette by group and key. */
export const colourOf = (
  palette: PaletteValues | null,
  group: string,
  key?: string,
): string | undefined => {
  const node = palette?.[group]
  if (key === undefined) return typeof node === 'string' ? node : undefined
  return node && typeof node === 'object' ? node[key] : undefined
}

const channel = (v: number) => {
  const s = v / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

const luminance = ({ r, g, b }: Rgb) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

const over = (fg: Rgb, bg: Rgb): Rgb => ({
  r: fg.r * fg.a + bg.r * (1 - fg.a),
  g: fg.g * fg.a + bg.g * (1 - fg.a),
  b: fg.b * fg.a + bg.b * (1 - fg.a),
  a: 1,
})

/** WCAG contrast ratio of a text colour on a ground (a translucent text colour is laid over the ground); null when either is no colour. */
export const contrastRatio = (fg: string | undefined, bg: string | undefined): number | null => {
  const f = fg ? parseColour(fg) : null
  const b = bg ? parseColour(bg) : null
  if (!f || !b) return null
  const ground = over(b, { r: 255, g: 255, b: 255, a: 1 })
  const a = luminance(over(f, ground))
  const c = luminance(ground)
  return (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)
}

export interface ContrastResult {
  ratio: number | null
  /** Passes WCAG AA for normal text (4.5:1). */
  pass: boolean
}

export const rate = (fg: string | undefined, bg: string | undefined): ContrastResult => {
  const ratio = contrastRatio(fg, bg)
  return { ratio, pass: ratio !== null && ratio >= AA }
}

/** "4.52:1 AA" / "3.10:1 fails AA" / "n/a". */
export const describeContrast = ({ ratio, pass }: ContrastResult): string =>
  ratio === null ? 'n/a' : `${ratio.toFixed(2)}:1 ${pass ? 'AA' : 'fails AA'}`
