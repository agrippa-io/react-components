// Pure helpers for the story screenshots (design-system-1 D10). Kept free of
// Playwright and Docker so they are unit tested.
import path from 'node:path'

/**
 * The theme x mode matrix (design-system-1 4.5), read from the toolbar's globalTypes
 * of the built preview, which lists the registry's themes: a theme added to the
 * registry is captured with no other change. `system` is left out (it is light or dark).
 */
/** The toolbar's side-by-side choice (4.2): not a theme, so it has no cell of its own. */
const ALL_THEMES = 'all'

export const matrixFrom = (globalTypes) => {
  const items = (key) => (globalTypes?.[key]?.toolbar?.items ?? []).map((i) => i.value ?? i)
  const modes = items('mode').filter((m) => m !== 'system')
  return items('theme')
    .filter((theme) => theme !== ALL_THEMES)
    .flatMap((theme) => modes.map((mode) => ({ theme, mode })))
}

/** `--theme <id>` or `--theme=<id>` of the command line: the one theme to capture, or undefined for all. */
export const themeFromArgs = (args) => {
  const i = args.findIndex((a) => a === '--theme' || a.startsWith('--theme='))
  if (i < 0) return undefined
  const id = args[i].includes('=') ? args[i].slice('--theme='.length) : args[i + 1]
  if (!id || id.startsWith('--')) throw new Error('visual: --theme needs a theme id')
  return id
}

/** The cells of one theme; an id the preview does not list is an error (it is not registered, or not saved yet). */
export const onlyTheme = (matrix, theme) => {
  if (theme === undefined) return matrix
  const cells = matrix.filter((c) => c.theme === theme)
  if (!cells.length) {
    const known = [...new Set(matrix.map((c) => c.theme))].join(', ')
    throw new Error(`visual: no theme '${theme}' in the preview (registered: ${known})`)
  }
  return cells
}

/** A default tag from preview.js; a story that cannot be stable (a map, a live chart) has `!visual`. */
export const VISUAL_TAG = 'visual'

/** Story entries of Storybook's index.json that are captured, sorted by id. */
export const selectStories = (index) =>
  Object.values(index.entries ?? {})
    .filter((e) => e.type === 'story' && (e.tags ?? []).includes(VISUAL_TAG))
    .map((e) => e.id)
    .sort()

/** Capture size: 800 wide unless the story is tagged `viewport-desktop` (1280) or `viewport-narrow` (390). */
export const VIEWPORTS = {
  'viewport-desktop': { width: 1280, height: 800 },
  'viewport-narrow': { width: 390, height: 800 },
}
export const DEFAULT_VIEWPORT = { width: 800, height: 600 }

/** The viewport per story id, from the tags of Storybook's index.json. */
export const viewportsFrom = (index) =>
  Object.fromEntries(
    Object.values(index.entries ?? {})
      .filter((e) => e.type === 'story')
      .map((e) => [
        e.id,
        VIEWPORTS[(e.tags ?? []).find((t) => t in VIEWPORTS)] ?? DEFAULT_VIEWPORT,
      ]),
  )

export const baselinePath = (root, { theme, mode }, id) =>
  path.join(root, '__screenshots__', theme, mode, `${id}.png`)

export const actualPath = (root, { theme, mode }, id) =>
  path.join(root, 'test-results', 'visual', theme, mode, `${id}.png`)

export const storyUrl = (base, id, { theme, mode }) =>
  `${base}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=${encodeURIComponent(`theme:${theme};mode:${mode}`)}`

/** Compare two captures: no differing pixel is allowed, so the PNG bytes must match. */
export const same = (a, b) => a.length === b.length && a.equals(b)

/** Pins every animation, transition and caret, and hides click ripples, so a capture does not depend on timing. */
export const FREEZE_CSS =
  '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important;scroll-behavior:auto!important}.MuiTouchRipple-root{display:none!important}'
