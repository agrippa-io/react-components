import { useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { CssBaseline } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'

import { getDesignTheme } from '../registry'
import { resolveThemeMode, systemPrefersDark, type ThemeMode } from '../theme'

export interface DesignThemeProviderProps {
  /** A registered theme id. Default: `agrippa`. */
  theme?: string
  /** `light`, `dark`, or `system` to follow prefers-color-scheme. Default: `system`. */
  mode?: ThemeMode
  /** Render CssBaseline (page background, text colour, link colour). Default: true. */
  baseline?: boolean
  children?: ReactNode
}

const subscribe = (notify: () => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  const query = window.matchMedia('(prefers-color-scheme: light)')
  query.addEventListener?.('change', notify)
  return () => query.removeEventListener?.('change', notify)
}

/** The OS preference as a live value: re-renders when it changes. */
const usePrefersDark = (): boolean => useSyncExternalStore(subscribe, systemPrefersDark, () => true)

/** Provides a registered theme in a mode (and CssBaseline) to the tree. */
export const DesignThemeProvider = ({
  theme = 'agrippa',
  mode = 'system',
  baseline = true,
  children,
}: DesignThemeProviderProps) => {
  const prefersDark = usePrefersDark()
  const resolved = resolveThemeMode(mode, prefersDark)
  const muiTheme = useMemo(() => getDesignTheme(theme, resolved), [theme, resolved])
  return (
    <ThemeProvider theme={muiTheme}>
      {baseline && <CssBaseline />}
      {children}
    </ThemeProvider>
  )
}
