import type { Theme } from '@mui/material'

import type { ThemeTokens } from '../../../theme/definition'

const tokens = (t: Theme): ThemeTokens => (t as { tokens?: ThemeTokens }).tokens ?? {}

/** The theme's monospace stack (`tokens.font.mono`). */
export const monoFont = (t: Theme): string | undefined => tokens(t).font?.mono

/** The theme's accent colour (`tokens.accent`), for focus rings and drop markers. */
export const accentColor = (t: Theme): string | undefined => tokens(t).accent as string | undefined
