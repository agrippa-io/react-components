import type { Theme } from '@mui/material/styles'

import { agrippaDefinition } from '../agrippa'
import { createDesignTheme, type DesignThemeMode } from '../create'
import { devPortal } from '../dev-portal'
import { type ThemeDefinition } from '../definition'
import { epicTracker } from '../epic-tracker'

// The theme registry (design-system-1 3.6): every theme by id. Apps and Storybook
// read it; an app with its own theme calls `registerTheme`.

const definitions = new Map<string, ThemeDefinition>()
const built = new Map<string, Theme>()

/** Adds (or replaces) a theme by its id; a theme that extends it is rebuilt on next use. */
export const registerTheme = (definition: ThemeDefinition): ThemeDefinition => {
  definitions.set(definition.id, definition)
  built.clear()
  return definition
}

/** The definition registered under `id`, if any. */
export const getThemeDefinition = (id: string): ThemeDefinition | undefined => definitions.get(id)

/** The registered definitions, in registration order. */
export const listThemes = (): ThemeDefinition[] => [...definitions.values()]

/** The registered ids, in registration order. */
export const themeIds = (): string[] => [...definitions.keys()]

/** The MUI theme (with `theme.tokens`) for a registered id and a mode; built once, then cached. Throws on an unknown id. */
export const getDesignTheme = (id: string, mode: DesignThemeMode = 'light'): Theme => {
  const key = `${id}:${mode}`
  const cached = built.get(key)
  if (cached) return cached
  const definition = definitions.get(id)
  if (!definition) {
    throw new Error(`Theme "${id}" is not registered (registered: ${themeIds().join(', ')})`)
  }
  const theme = createDesignTheme(definition, mode, { resolve: getThemeDefinition })
  built.set(key, theme)
  return theme
}

/** The built-in themes. */
export const builtInThemes: ThemeDefinition[] = [agrippaDefinition, epicTracker, devPortal]
builtInThemes.forEach(registerTheme)

/** A read-only view of the registry: the ids, in registration order. */
export const themes = {
  get ids() {
    return themeIds()
  },
  get all() {
    return listThemes()
  },
}
