/// <reference types="vite/client" />
import { registerTheme } from './registry'
import { loadThemeFiles } from './themeFiles'

// Every file in src/themes is a theme: a new id is added, an id of a built-in theme
// replaces it. "Save to repo" in the Theme panel writes these files.
// Storybook's manager bundle (esbuild, not Vite) also reaches this file through the theme
// barrel; there `import.meta` is empty and the glob throws, which must not stop the addon from
// registering. The manager then lists the built-in themes only.
/* v8 ignore start -- the catch is reached only in the manager's esbuild bundle; `yarn test:addon` covers it */
const files = (() => {
  try {
    return import.meta.glob('../../themes/*.json', { eager: true })
  } catch {
    return {}
  }
})()
/* v8 ignore stop */

loadThemeFiles(files).forEach(registerTheme)
