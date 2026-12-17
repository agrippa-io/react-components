import { createTheme, type Theme, type ThemeOptions } from '@mui/material/styles'

// The shared Agrippa MUI themes: a light and a dark sky palette anchored on the
// LoCloud icon. Promoted from react-dev-portal (src/theme, AA-checked in
// dev-portal-0-2) and react-docs (src/theme), which kept identical copies.
// Every text and status colour meets WCAG AA on both surfaces (theme.test.ts).

/** What a host (or the OS) asks for. 'system' follows prefers-color-scheme. */
export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedThemeMode = 'light' | 'dark'

/** Shape, typography and component defaults shared by both modes. */
export const sharedThemeOptions: ThemeOptions = {
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: '2rem', fontWeight: 600 },
    h2: { fontSize: '1.5rem', fontWeight: 600 },
    h3: { fontSize: '1.25rem', fontWeight: 600 },
    h6: { fontSize: '1rem', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      // Raw anchors (e.g. a router <Link>) carry no MUI styling and fall back to
      // the browser's #0000EE, illegible on the dark ground. Give every link the
      // primary colour; MUI <Link>, which sets its own colour, is unaffected.
      styleOverrides: (theme: Theme) => ({
        a: { color: theme.palette.primary.main },
      }),
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          height: 65,
          justifyContent: 'center',
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: 'none', fontWeight: 500 } },
    },
  },
}

/** Light palette: deep sky, pale sky, cloud white, shadow grey. */
export const lightThemeOptions: ThemeOptions = {
  ...sharedThemeOptions,
  palette: {
    mode: 'light',
    // #2F72A3: 4.9:1 on the ground, 5.2:1 under white (MUI-ish #4A90C2 failed AA).
    primary: { main: '#2F72A3', light: '#A8C8E0', dark: '#245A82', contrastText: '#FFFFFF' },
    // #5E7387: ~5:1 under white; the old #8FA4B8 tint (1.9:1) moves to `light`.
    secondary: { main: '#5E7387', light: '#8FA4B8', dark: '#46586A', contrastText: '#FFFFFF' },
    // Status colours pinned with their hover shades: MUI's light warning #ED6C02
    // and info #0288D1 fail AA under white chip text.
    error: { main: '#D32F2F', dark: '#B71C1C', contrastText: '#FFFFFF' },
    warning: { main: '#B45309', dark: '#8A4006', contrastText: '#FFFFFF' },
    info: { main: '#0277BD', dark: '#01579B', contrastText: '#FFFFFF' },
    success: { main: '#2E7D32', dark: '#1B5E20', contrastText: '#FFFFFF' },
    background: { default: '#F7FAFC', paper: '#FFFFFF' },
    text: { primary: '#1F2933', secondary: '#52606D' },
  },
}

/** Dark palette: the same sky hues lifted for contrast on a deep navy ground. */
export const darkThemeOptions: ThemeOptions = {
  ...sharedThemeOptions,
  palette: {
    mode: 'dark',
    // Contained buttons fill with `dark` on hover under the dark contrastText,
    // so the dark shades stay light enough for AA.
    primary: { main: '#6BA9D6', light: '#A8C8E0', dark: '#4F8BBB', contrastText: '#0B1620' },
    secondary: { main: '#8FA4B8', light: '#B7C5D2', dark: '#6E869C', contrastText: '#0B1620' },
    // MUI's dark error #F44336 under white text is 3.7:1, so status colours take
    // the dark contrastText.
    error: { main: '#F2726A', dark: '#E35D55', contrastText: '#0B1620' },
    warning: { main: '#FFA726', dark: '#F59200', contrastText: '#0B1620' },
    info: { main: '#29B6F6', dark: '#0FA3E6', contrastText: '#0B1620' },
    success: { main: '#66BB6A', dark: '#4CAF50', contrastText: '#0B1620' },
    background: { default: '#0F1B26', paper: '#16242F' },
    text: { primary: '#E6EDF3', secondary: '#9FB0BD' },
    divider: 'rgba(255, 255, 255, 0.12)',
  },
}

export const lightTheme: Theme = createTheme(lightThemeOptions)
export const darkTheme: Theme = createTheme(darkThemeOptions)

/** The light theme, for callers that want one default theme. */
export const theme = lightTheme

/**
 * Whether the OS asks for dark. Dark unless `prefers-color-scheme: light`
 * matches, so a server render or a browser without matchMedia gets dark.
 */
export const systemPrefersDark = (): boolean =>
  !(
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  )

/** 'system' becomes the OS preference; light and dark pass through. */
export const resolveThemeMode = (
  mode: ThemeMode,
  prefersDark: boolean = systemPrefersDark(),
): ResolvedThemeMode => (mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode)

/** The theme for a mode; 'system' resolves against `prefersDark` (default: the OS). */
export const getTheme = (mode: ThemeMode, prefersDark?: boolean): Theme =>
  resolveThemeMode(mode, prefersDark) === 'dark' ? darkTheme : lightTheme
