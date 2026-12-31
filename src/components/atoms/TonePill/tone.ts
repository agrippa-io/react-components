import type { Theme } from '@mui/material/styles'

export interface ToneColors {
  /** Text colour. */
  fg: string
  /** Fill behind the label; `null` is transparent. */
  bg: string | null
  /** Outline colour. */
  border: string
}

export type ToneVariant = 'tint' | 'solid' | 'outline'

// The names the tracker and the portal use for the same intents.
const ALIAS: Record<string, string> = {
  done: 'success',
  review: 'info',
  wip: 'warning',
  out: 'error',
  blocked: 'error',
  plan: 'neutral',
}

const intentOf = (theme: Theme, name: string) => {
  const p = theme.palette
  if (name === 'success' || name === 'info' || name === 'warning' || name === 'error')
    return p[name]
  if (name === 'neutral') return p.secondary
  return null
}

/**
 * Resolves a tone name to colours. `theme.tokens.status[tone]` (or the named
 * token group in `group`) wins; a tone the theme does not define falls back to
 * its MUI palette intent, and an unknown one to muted text.
 */
export const toneColors = (
  theme: Theme,
  tone: string,
  variant: ToneVariant = 'tint',
  group = 'status',
): ToneColors => {
  const groups = theme.tokens as Record<string, unknown>
  const table = (groups[group] ?? {}) as Record<
    string,
    { main: string; contrastText?: string; background?: string; border?: string }
  >
  const token = table[tone] ?? (group === 'status' ? table[ALIAS[tone] ?? ''] : undefined)
  const intent = token ? null : intentOf(theme, ALIAS[tone] ?? tone)
  const main = token?.main ?? intent?.main ?? theme.palette.text.secondary
  if (variant === 'solid') {
    const fg = token?.contrastText ?? intent?.contrastText ?? theme.palette.getContrastText(main)
    return { fg, bg: main, border: main }
  }
  if (variant === 'outline') return { fg: main, bg: null, border: token?.border ?? main }
  const bg = token?.background ?? (intent ? `color-mix(in srgb, ${main} 14%, transparent)` : null)
  return { fg: main, bg, border: token?.border ?? 'transparent' }
}
