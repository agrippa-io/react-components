import type { ThemeDefinition, ThemeModeDefinition } from '../definition'

// The Epic Tracker's theme as a definition (design-system-1 3.4): the colours of
// its tokens.ts and the MUI options of its createAppTheme, light and dark, as
// JSON. epic-tracker.test.ts holds the result equal to a committed snapshot of
// createAppTheme (scripts/snapshot-epic-tracker-theme.mjs), so this changes no pixel.

const font = {
  sans: '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
  condensed: '"IBM Plex Sans Condensed", "IBM Plex Sans", system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, "SF Mono", Menlo, monospace',
}

interface Colours {
  bg: string
  surface: string
  fg: string
  muted: string
  line: string
  accent: string
  status: Record<'done' | 'wip' | 'review' | 'plan' | 'out' | 'blocked', [fg: string, bg: string]>
  chart: [estimate: string, actual: string]
  limit: string
}

const mode = (mode: 'light' | 'dark', t: Colours): ThemeModeDefinition => ({
  mui: {
    palette: {
      mode,
      primary: { main: t.accent },
      background: { default: t.bg, paper: t.surface },
      text: { primary: t.fg, secondary: t.muted },
      divider: t.line,
      success: { main: t.status.done[0] },
      warning: { main: t.status.wip[0] },
      error: { main: t.status.out[0] },
      // AA: MUI's default light info (#0288d1) gives white text 3.86:1, and its dark secondary.dark
      // (#ab47bc) gives the dark text 4.36:1 (design-system-1 fu-2).
      ...(mode === 'light'
        ? { info: { main: '#0277bd' } }
        : { secondary: { main: '#ce93d8', dark: '#ba68c8' } }),
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: font.sans,
      fontSize: (15 * 14) / 16,
      h1: { fontFamily: font.condensed, fontWeight: 600, fontSize: '2.125rem', lineHeight: 1.15 },
      h2: { fontFamily: font.condensed, fontWeight: 600, fontSize: '1.375rem', lineHeight: 1.2 },
      h3: { fontWeight: 600, fontSize: '1rem', lineHeight: 1.3 },
      overline: {
        fontFamily: font.mono,
        fontWeight: 500,
        fontSize: '0.75rem',
        letterSpacing: '0.08em',
        lineHeight: 1,
      },
      caption: { color: t.muted },
    },
    components: {
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { border: `1px solid ${t.line}`, backgroundImage: 'none' } },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'transparent' },
        styleOverrides: {
          root: { border: 0, borderBottom: `1px solid ${t.line}`, backgroundColor: t.surface },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderColor: t.line, verticalAlign: 'top' },
          head: {
            fontFamily: font.mono,
            fontSize: 12,
            fontWeight: 500,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: t.muted,
          },
        },
      },
    },
  },
  tokens: {
    // The six status tones of the tracker: fg is the tone, bg the tint behind it.
    status: Object.fromEntries(
      Object.entries(t.status).map(([name, [main, background]]) => [name, { main, background }]),
    ),
    // estimate, actual (validated together for colour-blind separation and contrast on the panel).
    chart: t.chart,
    surface: { page: t.bg, panel: t.surface },
    line: { default: t.line },
    font,
    size: { base: (15 * 14) / 16 },
    // AppShellTemplate: the tracker's 232 px sidebar and 64 px bar.
    layout: { sideNavWidth: 232, topBarHeight: 64 },
    text: { primary: t.fg, muted: t.muted },
    accent: t.accent,
    // A day lost to the AI credit limit on the contribution graph: red, apart from the green scale.
    limit: t.limit,
  },
})

export const epicTracker: ThemeDefinition = {
  id: 'epic-tracker',
  name: 'Epic Tracker',
  modes: {
    light: mode('light', {
      bg: '#f6f7f8',
      surface: '#ffffff',
      fg: '#1b2127',
      muted: '#5d6873',
      line: '#dde1e5',
      accent: '#1f6f8b',
      status: {
        done: ['#26703f', '#e3f2e8'],
        wip: ['#9a5b00', '#fbefd9'],
        review: ['#1f6f8b', '#e1eff4'],
        plan: ['#5d6873', '#eceff2'],
        out: ['#8a3b3b', '#f6e4e4'],
        blocked: ['#8a3b3b', '#f6e4e4'],
      },
      chart: ['#1a73a8', '#c2531f'],
      limit: '#d1242f',
    }),
    dark: mode('dark', {
      bg: '#12171c',
      surface: '#1a2027',
      fg: '#e3e8ec',
      muted: '#9aa6b1',
      line: '#2c343d',
      accent: '#5fb3d1',
      status: {
        done: ['#6fcf97', '#183324'],
        wip: ['#f2b25c', '#3a2a12'],
        review: ['#5fb3d1', '#15303b'],
        plan: ['#9aa6b1', '#242c35'],
        out: ['#e89a9a', '#3a2020'],
        blocked: ['#e89a9a', '#3a2020'],
      },
      chart: ['#3b9ad4', '#d9733f'],
      limit: '#f85149',
    }),
  },
}
