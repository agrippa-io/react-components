// Pure helpers for the story screenshots (design-system-1 D10). Kept free of
// Playwright and Docker so they are unit tested.
import path from 'node:path'

/** The theme x mode matrix. Slice 03 adds themes; 4.5 grows the matrix. */
export const MATRIX = [
  { theme: 'default', mode: 'light' },
  { theme: 'default', mode: 'dark' },
]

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
