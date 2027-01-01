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
