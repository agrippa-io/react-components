import type { Theme, ThemeOptions } from '@mui/material/styles'

import { agrippaDefinition } from './agrippa'
import { createDesignTheme, resolveDesignMode } from './create'

// The shared Agrippa MUI themes, built from the `agrippa` definition (design-system-1 3.3): a light and a dark sky palette anchored on the
// LoCloud icon. Promoted from react-dev-portal (src/theme, AA-checked in
// dev-portal-0-2) and react-docs (src/theme), which kept identical copies.
// Every text and status colour meets WCAG AA on both surfaces (theme.test.ts).

/** What a host (or the OS) asks for. 'system' follows prefers-color-scheme. */
export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedThemeMode = 'light' | 'dark'

const optionsOf = (mode: 'light' | 'dark'): ThemeOptions =>
  resolveDesignMode(agrippaDefinition, mode).mui as ThemeOptions

/** Light palette: deep sky, pale sky, cloud white, shadow grey. */
export const lightThemeOptions: ThemeOptions = optionsOf('light')

/** Dark palette: the same sky hues lifted for contrast on a deep navy ground. */
export const darkThemeOptions: ThemeOptions = optionsOf('dark')

/** Shape, typography and component defaults shared by both modes (no palette). */
export const sharedThemeOptions: ThemeOptions = { ...lightThemeOptions, palette: undefined }

export const lightThemeOptions: ThemeOptions =
  resolveDesignMode(agrippaDefinition, 'light').mui ?? {}

/** Dark palette: the same sky hues lifted for contrast on a deep navy ground. */
export const darkThemeOptions: ThemeOptions = resolveDesignMode(agrippaDefinition, 'dark').mui ?? {}

export const lightTheme: Theme = createDesignTheme(agrippaDefinition, 'light')
export const darkTheme: Theme = createDesignTheme(agrippaDefinition, 'dark')

/** The light theme, for callers that want one default theme. */
export const theme = lightTheme

/**
 * Whether the OS asks for dark. Dark unless `prefers-color-scheme: light`
 * matches, so a server render or a browser without matchMedia gets dark.
 */
export const systemPrefersDark = (): boolean =>
  !(
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  )

/** 'system' becomes the OS preference; light and dark pass through. */
export const resolveThemeMode = (
  mode: ThemeMode,
  prefersDark: boolean = systemPrefersDark(),
): ResolvedThemeMode => (mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode)

/** The theme for a mode; 'system' resolves against `prefersDark` (default: the OS). */
export const getTheme = (mode: ThemeMode, prefersDark?: boolean): Theme =>
  resolveThemeMode(mode, prefersDark) === 'dark' ? darkTheme : lightTheme
