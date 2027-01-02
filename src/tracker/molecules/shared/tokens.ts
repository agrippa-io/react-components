import type { Theme } from '@mui/material'

import type { ThemeTokens } from '../../../theme/definition'

const tokens = (t: Theme): ThemeTokens => (t as { tokens?: ThemeTokens }).tokens ?? {}

/** The theme's monospace stack (`tokens.font.mono`). */
export const monoFont = (t: Theme): string | undefined => tokens(t).font?.mono

/** The theme's accent colour (`tokens.accent`), for focus rings and drop markers. */
export const accentColor = (t: Theme): string | undefined => tokens(t).accent as string | undefined

/** The muted text colour (`tokens.text.muted`). */
export const mutedColor = (t: Theme): string | undefined =>
  (tokens(t).text as { muted?: string } | undefined)?.muted

/** The colour of a day lost to the AI credit limit (`tokens.limit`). */
export const limitColor = (t: Theme): string | undefined => tokens(t).limit as string | undefined

/** A status tone's colour and tint (`tokens.status.<tone>`), with safe fallbacks. */
export const statusTone = (t: Theme, tone: string): { fg: string; bg: string } => {
  const s = tokens(t).status?.[tone]
  return { fg: s?.main ?? t.palette.text.primary, bg: s?.background ?? 'transparent' }
}

/** The page background (`tokens.surface.page`). */
export const pageColor = (t: Theme): string | undefined => tokens(t).surface?.page

/** The divider colour (`tokens.line.default`). */
export const lineColor = (t: Theme): string | undefined => tokens(t).line?.default

/** The condensed heading font (`tokens.font.condensed`). */
export const condensedFont = (t: Theme): string | undefined => tokens(t).font?.condensed

/** The colour of a status tone (`tokens.status[tone].main`); the muted text colour when the theme has no such tone. */
export const statusColor = (t: Theme, tone: string): string =>
  tokens(t).status?.[tone]?.main ?? t.palette.text.secondary

/** The page surface (`tokens.surface.page`), the hover fill of a card. */
export const pageSurface = (t: Theme): string | undefined => tokens(t).surface?.page

/**
 * The tracker's pill is a borderless inline-block; `TonePill` adds a 1px border and is inline-flex,
 * which is 2px taller. Organisms pass this so a page does not move (the screenshots gate it).
 */
export const PILL_SX = { display: 'inline-block', border: 0 } as const
