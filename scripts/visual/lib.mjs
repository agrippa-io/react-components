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

/** A default tag from preview.js; a story that cannot be stable (a map, a live chart) has `!visual`. */
export const VISUAL_TAG = 'visual'

/** Story entries of Storybook's index.json that are captured, sorted by id. */
export const selectStories = (index) =>
  Object.values(index.entries ?? {})
    .filter((e) => e.type === 'story' && (e.tags ?? []).includes(VISUAL_TAG))
    .map((e) => e.id)
    .sort()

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
