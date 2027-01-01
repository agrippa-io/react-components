// The curated prop table (theme-builder-1 2.6): the MUI components the apps use, the
// `defaultProps` worth setting from a control, and the slots of `styleOverrides`.

export type PropKind =
  | { type: 'select'; options: string[] }
  | { type: 'boolean' }
  | { type: 'number'; step?: number }
  | { type: 'text' }

export interface PropSpec {
  name: string
  kind: PropKind
}

export interface ComponentSpec {
  /** MUI theme key, e.g. `MuiButton`. */
  key: string
  props: PropSpec[]
  /** Slots `styleOverrides` accepts (`root` first). */
  slots: string[]
}

const sel = (name: string, ...options: string[]): PropSpec => ({
  name,
  kind: { type: 'select', options },
})
const bool = (name: string): PropSpec => ({ name, kind: { type: 'boolean' } })
const num = (name: string, step?: number): PropSpec => ({ name, kind: { type: 'number', step } })
const txt = (name: string): PropSpec => ({ name, kind: { type: 'text' } })

const SIZE = ['small', 'medium', 'large']
const COLORS = ['primary', 'secondary', 'error', 'warning', 'info', 'success']

export const COMPONENTS: ComponentSpec[] = [
  {
    key: 'MuiButton',
    props: [
      sel('variant', 'text', 'outlined', 'contained'),
      sel('color', 'inherit', ...COLORS),
      sel('size', ...SIZE),
      bool('disableElevation'),
      bool('disableRipple'),
      bool('fullWidth'),
    ],
    slots: ['root', 'contained', 'outlined', 'text', 'sizeSmall', 'sizeLarge'],
  },
  {
    key: 'MuiChip',
    props: [
      sel('variant', 'filled', 'outlined'),
      sel('color', 'default', ...COLORS),
      sel('size', 'small', 'medium'),
    ],
    slots: ['root', 'label', 'filled', 'outlined', 'deleteIcon'],
  },
  {
    key: 'MuiPaper',
    props: [sel('variant', 'elevation', 'outlined'), num('elevation', 1), bool('square')],
    slots: ['root', 'rounded', 'outlined', 'elevation'],
  },
  {
    key: 'MuiAppBar',
    props: [
      sel('color', 'default', 'inherit', 'transparent', ...COLORS),
      sel('position', 'fixed', 'absolute', 'sticky', 'static', 'relative'),
      bool('enableColorOnDark'),
      num('elevation', 1),
    ],
    slots: ['root', 'colorPrimary', 'colorDefault'],
  },
  {
    key: 'MuiTextField',
    props: [
      sel('variant', 'outlined', 'filled', 'standard'),
      sel('size', 'small', 'medium'),
      sel('margin', 'none', 'dense', 'normal'),
      bool('fullWidth'),
    ],
    slots: ['root'],
  },
  {
    key: 'MuiTable',
    props: [
      sel('size', 'small', 'medium'),
      sel('padding', 'normal', 'checkbox', 'none'),
      bool('stickyHeader'),
    ],
    slots: ['root', 'stickyHeader'],
  },
  {
    key: 'MuiTableCell',
    props: [
      sel('size', 'small', 'medium'),
      sel('padding', 'normal', 'checkbox', 'none'),
      sel('align', 'inherit', 'left', 'center', 'right', 'justify'),
    ],
    slots: ['root', 'head', 'body', 'footer', 'sizeSmall'],
  },
  {
    key: 'MuiTabs',
    props: [
      sel('variant', 'standard', 'scrollable', 'fullWidth'),
      sel('indicatorColor', 'primary', 'secondary'),
      sel('textColor', 'primary', 'secondary', 'inherit'),
      bool('centered'),
    ],
    slots: ['root', 'flexContainer', 'indicator', 'scroller'],
  },
  {
    key: 'MuiAlert',
    props: [
      sel('variant', 'standard', 'filled', 'outlined'),
      sel('severity', 'success', 'info', 'warning', 'error'),
    ],
    slots: ['root', 'icon', 'message', 'action', 'standard', 'filled', 'outlined'],
  },
  {
    key: 'MuiDialog',
    props: [
      sel('maxWidth', 'xs', 'sm', 'md', 'lg', 'xl'),
      bool('fullWidth'),
      bool('fullScreen'),
      bool('scroll'),
    ],
    slots: ['root', 'paper', 'container'],
  },
  {
    key: 'MuiDrawer',
    props: [
      sel('variant', 'permanent', 'persistent', 'temporary'),
      sel('anchor', 'left', 'right', 'top', 'bottom'),
    ],
    slots: ['root', 'paper', 'docked'],
  },
  {
    key: 'MuiTooltip',
    props: [
      sel('placement', 'bottom', 'top', 'left', 'right'),
      bool('arrow'),
      num('enterDelay', 50),
    ],
    slots: ['tooltip', 'arrow', 'popper'],
  },
  {
    key: 'MuiIconButton',
    props: [
      sel('size', ...SIZE),
      sel('color', 'default', 'inherit', ...COLORS),
      bool('disableRipple'),
    ],
    slots: ['root', 'sizeSmall', 'sizeLarge'],
  },
  {
    key: 'MuiCard',
    props: [sel('variant', 'elevation', 'outlined'), num('elevation', 1)],
    slots: ['root'],
  },
  {
    key: 'MuiLink',
    props: [sel('underline', 'none', 'hover', 'always'), txt('variant')],
    slots: ['root'],
  },
]

export const findComponent = (key: string): ComponentSpec | undefined =>
  COMPONENTS.find((c) => c.key === key)
