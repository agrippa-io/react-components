import type { ThemeMode } from '../theme'

// The Storybook manager (its own UI) follows the selected mode (design-system-1 4.4).
// `system` follows the operating system's colour scheme, as the stories do.

export type ManagerScheme = 'light' | 'dark'

/** Light or dark for a mode global; `system` and anything unknown use the OS preference. */
export const managerScheme = (mode: unknown, systemPrefersDark: boolean): ManagerScheme => {
  if (mode === 'light' || mode === 'dark') return mode satisfies ThemeMode
  return systemPrefersDark ? 'dark' : 'light'
}

/** Whether the OS asks for a dark scheme (false where there is no `matchMedia`). */
export const systemPrefersDark = (
  win: Pick<Window, 'matchMedia'> | undefined = typeof window === 'undefined' ? undefined : window,
): boolean => !!win?.matchMedia?.('(prefers-color-scheme: dark)').matches
