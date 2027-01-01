import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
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

/**
 * Try a draft in an app (theme-builder-1 D12): in dev mode only, `?designTheme=<share payload>`
 * swaps in the draft. The module is imported lazily behind a build-time constant, so a
 * production bundle drops the branch and the parameter is ignored.
 */
const useDevDraft = (): string | undefined => {
  const [id, setId] = useState<string>()
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' || typeof window === 'undefined') return
    let live = true
    void import('./devDraft').then(async (m) => {
      const draftId = await m.registerDevDraft(window.location.search)
      if (live && draftId) setId(draftId)
    })
    return () => {
      live = false
    }
  }, [])
  return id
}

/** Provides a registered theme in a mode (and CssBaseline) to the tree. */
export const DesignThemeProvider = ({
  theme = 'agrippa',
  mode = 'system',
  baseline = true,
  children,
}: DesignThemeProviderProps) => {
  const draftId = useDevDraft()
  const prefersDark = usePrefersDark()
  const resolved = resolveThemeMode(mode, prefersDark)
  const muiTheme = useMemo(
    () => getDesignTheme(draftId ?? theme, resolved),
    [draftId, theme, resolved],
  )
  return (
    <ThemeProvider theme={muiTheme}>
      {baseline && <CssBaseline />}
      {children}
    </ThemeProvider>
  )
}
