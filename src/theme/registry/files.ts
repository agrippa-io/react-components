/// <reference types="vite/client" />
import { registerTheme } from './registry'
import { loadThemeFiles } from './themeFiles'

// Every file in src/themes is a theme: a new id is added, an id of a built-in theme
// replaces it. "Save to repo" in the Theme panel writes these files.
loadThemeFiles(import.meta.glob('../../themes/*.json', { eager: true })).forEach(registerTheme)
