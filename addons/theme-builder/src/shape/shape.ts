import type { Path } from '../draft'

/** A number field of the tab: where it lives in a mode's patch, and how it reads the base theme. */
export interface ShapeField {
  label: string
  path: Path
  /** Allowed units; `['']` means a bare number. */
  units: string[]
  step?: number
  /** Reads the base value from the built theme of the base. */
  read: (theme: any) => number | undefined
}

export interface ShapeGroup {
  title: string
  fields: ShapeField[]
}

const px = ['px']
const bare = ['']

/** Radius and the spacing unit (MUI `shape`, `spacing`). */
const SHAPE: ShapeGroup = {
  title: 'Shape and spacing',
  fields: [
    {
      label: 'Border radius',
      path: ['mui', 'shape', 'borderRadius'],
      units: bare,
      read: (t) => t.shape?.borderRadius,
    },
    {
      label: 'Spacing unit',
      path: ['mui', 'spacing'],
      units: bare,
      read: (t) => t.spacing?.(1),
    },
  ],
}

/** Breakpoints, in px (MUI `breakpoints.values`). */
const BREAKPOINTS: ShapeGroup = {
  title: 'Breakpoints',
  fields: ['xs', 'sm', 'md', 'lg', 'xl'].map((key) => ({
    label: key,
    path: ['mui', 'breakpoints', 'values', key],
    units: bare,
    read: (t) => t.breakpoints?.values?.[key],
  })),
}

/** Stacking order (MUI `zIndex`). */
const Z_INDEX: ShapeGroup = {
  title: 'Z-index',
  fields: [
    'mobileStepper',
    'fab',
    'speedDial',
    'appBar',
    'drawer',
    'modal',
    'snackbar',
    'tooltip',
  ].map((key) => ({
    label: key,
    path: ['mui', 'zIndex', key],
    units: bare,
    read: (t) => t.zIndex?.[key],
  })),
}

/** The shell dimensions in px (`tokens.layout`). */
const LAYOUT: ShapeGroup = {
  title: 'Layout',
  fields: [
    ['sideNavWidth', 'Side nav width'],
    ['topBarHeight', 'Bar height'],
    ['pagePadding', 'Page padding'],
  ].map(([key, label]) => ({
    label,
    path: ['tokens', 'layout', key],
    units: px,
    read: (t) => t.tokens?.layout?.[key],
  })),
}

export const SHAPE_GROUPS: ShapeGroup[] = [SHAPE, BREAKPOINTS, Z_INDEX, LAYOUT]

/** The path of the shadows list (25 entries, index 0 is "none"). */
export const SHADOWS_PATH: Path = ['mui', 'shadows']

/** Write one elevation: the list is replaced whole (a patch cannot set one array item). */
export const withShadow = (current: readonly string[], index: number, value: string): string[] =>
  current.map((s, i) => (i === index ? value : s))
