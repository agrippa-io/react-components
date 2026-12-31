import { MODES } from './themeToolbar'

// The theme x mode matrix of the story tests (design-system-1 4.5). The themes are
// the registry's ids, so a theme registered later is covered with no other change.
// `system` is left out: it resolves to light or dark, which are already cells.

export interface StoryCell {
  theme: string
  mode: 'light' | 'dark'
}

/** Every registered theme in each concrete mode. */
export const storyMatrix = (ids: string[]): StoryCell[] =>
  ids.flatMap((theme) =>
    MODES.filter((mode): mode is 'light' | 'dark' => mode !== 'system').map((mode) => ({
      theme,
      mode,
    })),
  )
