/** The toolbar global of the before/after view (theme-builder-1 3.3). */
export const COMPARE_GLOBAL = 'themeCompare'
export type CompareMode = 'off' | 'side' | 'slider'

export const compareToolbarItems = (): { value: CompareMode; title: string }[] => [
  { value: 'off', title: 'Draft only' },
  { value: 'side', title: 'Before | after (side by side)' },
  { value: 'slider', title: 'Before | after (divider)' },
]

/** Anything unknown is `off`. */
export const resolveCompare = (value: unknown): CompareMode =>
  value === 'side' || value === 'slider' ? value : 'off'

/** Keeps the divider inside the canvas, in percent. */
export const clampPercent = (value: number): number =>
  Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 50

/** The divider position for a pointer at `clientX` over a box. */
export const percentAt = (clientX: number, left: number, width: number): number =>
  width > 0 ? clampPercent(((clientX - left) / width) * 100) : 50

/** Clips the "after" layer so it shows only right of the divider. */
export const afterClip = (percent: number): string => `inset(0 0 0 ${clampPercent(percent)}%)`
