import type { Theme } from '@mui/material/styles'
import { designFonts } from '../../../../src/theme/fonts'
import type { JsonValue } from '../../../../src/theme/definition'

/** The variants the editor lists, in the order MUI names them. */
export const VARIANTS = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'subtitle1',
  'subtitle2',
  'body1',
  'body2',
  'button',
  'caption',
  'overline',
] as const
export type Variant = (typeof VARIANTS)[number]

/** The properties of a variant the editor changes. */
export const VARIANT_PROPS = ['fontSize', 'fontWeight', 'lineHeight', 'letterSpacing'] as const
export type VariantProp = (typeof VARIANT_PROPS)[number]

export const FONT_WEIGHTS = ['100', '200', '300', '400', '500', '600', '700', '800', '900']

/** Where typography lives in a mode's patch. */
export const typographyPath = (...rest: Array<string | number>) =>
  ['mui', 'typography', ...rest] as const

/** The self-hosted families as ready-made stacks (design-system-1 D12), plus generic fallbacks. */
export const fontSuggestions: string[] = [
  ...designFonts.map((f) => `"${f}", "Helvetica", "Arial", sans-serif`),
  'ui-monospace, "SFMono-Regular", Menlo, monospace',
  'Georgia, "Times New Roman", serif',
  'system-ui, sans-serif',
]

/** The base value of a variant property in a built theme, as the JSON a field shows. */
export const baseOf = (
  theme: Theme,
  variant: Variant,
  prop: VariantProp,
): JsonValue | undefined => {
  const v = (theme.typography as unknown as Record<string, Record<string, unknown>>)[variant]?.[
    prop
  ]
  return typeof v === 'string' || typeof v === 'number' ? v : undefined
}

/** MUI's `fontSize` (the px size of 1rem, 14 by default) as a number. */
export const baseSizeOf = (theme: Theme): number => theme.typography.fontSize
