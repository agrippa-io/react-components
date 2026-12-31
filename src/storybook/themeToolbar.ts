import { themeIds, type ThemeMode } from '../theme'

// The Storybook toolbar choices (design-system-1 4.1): theme and mode globals.
// The theme list is read from the registry when the preview loads, so a theme
// registered later (a draft from theme-builder-1) shows up with no other change.

export const THEME_STORAGE_KEY = 'agrippa-design-system:storybook-globals'
export const DEFAULT_THEME = 'agrippa'
export const DEFAULT_MODE: ThemeMode = 'light'
export const MODES: ThemeMode[] = ['light', 'dark', 'system']

export interface ThemeGlobals {
  theme: string
  mode: ThemeMode
}

/** Toolbar items for `globalTypes.theme`: every registered theme. */
export const themeToolbarItems = (ids: string[] = themeIds()): { value: string; title: string }[] =>
  ids.map((id) => ({ value: id, title: id }))

/** Toolbar items for `globalTypes.mode`. */
export const modeToolbarItems = (): { value: ThemeMode; title: string; icon: string }[] => [
  { value: 'light', title: 'Light', icon: 'sun' },
  { value: 'dark', title: 'Dark', icon: 'moon' },
  { value: 'system', title: 'System', icon: 'browser' },
]

/** Turns whatever is stored or in the URL into valid globals; an unknown theme or mode falls back to the default. */
export const resolveGlobals = (
  input: { theme?: unknown; mode?: unknown } | undefined,
  ids: string[] = themeIds(),
): ThemeGlobals => ({
  theme:
    typeof input?.theme === 'string' && ids.includes(input.theme) ? input.theme : DEFAULT_THEME,
  mode: MODES.includes(input?.mode as ThemeMode) ? (input?.mode as ThemeMode) : DEFAULT_MODE,
})

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

const defaultStorage = (): StorageLike | undefined => {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

/** The last choice kept in local storage (valid values only). A URL `globals=` still wins in Storybook. */
export const loadGlobals = (storage: StorageLike | undefined = defaultStorage()): ThemeGlobals => {
  try {
    const raw = storage?.getItem(THEME_STORAGE_KEY)
    return resolveGlobals(raw ? JSON.parse(raw) : undefined)
  } catch {
    return resolveGlobals(undefined)
  }
}

/** Keeps the choice in local storage; storage failures (private mode, quota) are ignored. */
export const saveGlobals = (
  globals: ThemeGlobals,
  storage: StorageLike | undefined = defaultStorage(),
): void => {
  try {
    storage?.setItem(THEME_STORAGE_KEY, JSON.stringify(globals))
  } catch {
    // not persisted: the choice still applies for this session
  }
}
