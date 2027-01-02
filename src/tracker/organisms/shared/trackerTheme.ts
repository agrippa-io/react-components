import type { Theme } from '@mui/material/styles'

import type { ToneKey } from '../../types'

/** The tokens the run and queue panels read, typed as present: the library types every group optional. */
interface Tokens {
  status: Record<ToneKey, { main: string; background: string }>
  line: { default: string }
  font: { mono: string }
  text: { muted: string }
  accent: string
  limit: string
}

/** The epic-tracker theme's tokens (`theme.tokens`), for the values a panel composes itself. */
export const tk = (theme: Theme): Tokens => theme.tokens as unknown as Tokens

/** The theme's monospace stack, for `sx`. */
export const mono = { fontFamily: (t: Theme) => tk(t).font.mono } as const
