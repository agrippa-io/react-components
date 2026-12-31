import { describe, expect, it } from 'vitest'
import { createTheme, type Theme, type ThemeOptions } from '@mui/material/styles'

import { createDesignTheme } from '../create'
import { themeDefinitionSchema } from '../definition'
import { darkTheme, lightTheme } from '../theme'
import { agrippaDefinition } from './agrippa'

// Today's src/theme/theme.ts options, frozen as they were before the definition (3.3).
const shared: ThemeOptions = {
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
      styleOverrides: (theme: Theme) => ({ a: { color: theme.palette.primary.main } }),
    },
    MuiAppBar: { styleOverrides: { root: { height: 65, justifyContent: 'center' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: 'none', fontWeight: 500 } },
    },
  },
}
const legacyLight = createTheme({
  ...shared,
  palette: {
    mode: 'light',
    primary: { main: '#2F72A3', light: '#A8C8E0', dark: '#245A82', contrastText: '#FFFFFF' },
    secondary: { main: '#5E7387', light: '#8FA4B8', dark: '#46586A', contrastText: '#FFFFFF' },
    error: { main: '#D32F2F', dark: '#B71C1C', contrastText: '#FFFFFF' },
    warning: { main: '#B45309', dark: '#8A4006', contrastText: '#FFFFFF' },
    info: { main: '#0277BD', dark: '#01579B', contrastText: '#FFFFFF' },
    success: { main: '#2E7D32', dark: '#1B5E20', contrastText: '#FFFFFF' },
    background: { default: '#F7FAFC', paper: '#FFFFFF' },
    text: { primary: '#1F2933', secondary: '#52606D' },
  },
})
const legacyDark = createTheme({
  ...shared,
  palette: {
    mode: 'dark',
    primary: { main: '#6BA9D6', light: '#A8C8E0', dark: '#4F8BBB', contrastText: '#0B1620' },
    secondary: { main: '#8FA4B8', light: '#B7C5D2', dark: '#6E869C', contrastText: '#0B1620' },
    error: { main: '#F2726A', dark: '#E35D55', contrastText: '#0B1620' },
    warning: { main: '#FFA726', dark: '#F59200', contrastText: '#0B1620' },
    info: { main: '#29B6F6', dark: '#0FA3E6', contrastText: '#0B1620' },
    success: { main: '#66BB6A', dark: '#4CAF50', contrastText: '#0B1620' },
    background: { default: '#0F1B26', paper: '#16242F' },
    text: { primary: '#E6EDF3', secondary: '#9FB0BD' },
    divider: 'rgba(255, 255, 255, 0.12)',
  },
})

/** The theme as plain data: a style-override callback is replaced by what it returns for that theme. */
const plain = (t: Theme) => {
  const rest: Record<string, unknown> = { ...t }
  delete rest.tokens
  delete rest.report
  const copy = JSON.parse(
    JSON.stringify({ ...rest, components: { ...t.components, MuiCssBaseline: undefined } }),
  )
  const css = t.components?.MuiCssBaseline?.styleOverrides
  return { ...copy, cssBaseline: typeof css === 'function' ? css(t) : css }
}

describe('agrippa definition', () => {
  it('is a valid ThemeDefinition', () => {
    expect(themeDefinitionSchema.safeParse(agrippaDefinition).success).toBe(true)
    expect(agrippaDefinition.id).toBe('agrippa')
    expect(agrippaDefinition.extends).toBeUndefined()
  })

  it.each([
    ['light', legacyLight],
    ['dark', legacyDark],
  ] as const)("builds a %s theme deep-equal to today's", (mode, legacy) => {
    expect(plain(createDesignTheme(agrippaDefinition, mode))).toEqual(plain(legacy))
  })

  it("keeps lightTheme and darkTheme equal to today's", () => {
    expect(plain(lightTheme)).toEqual(plain(legacyLight))
    expect(plain(darkTheme)).toEqual(plain(legacyDark))
  })

  it('gives raw links the primary colour of each mode', () => {
    expect(plain(lightTheme).cssBaseline).toEqual({ a: { color: '#2F72A3' } })
    expect(plain(darkTheme).cssBaseline).toEqual({ a: { color: '#6BA9D6' } })
  })
})
