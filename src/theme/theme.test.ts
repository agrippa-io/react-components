import { afterEach, describe, expect, it, vi } from 'vitest'
import { createTheme, getContrastRatio, type Theme } from '@mui/material/styles'

import {
  darkTheme,
  darkThemeOptions,
  getTheme,
  lightTheme,
  resolveThemeMode,
  systemPrefersDark,
  theme,
} from './index'
import * as root from '../index'

const mockMatchMedia = (prefersLight: boolean) =>
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(prefers-color-scheme: light)' && prefersLight,
    })),
  )

describe('theme', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps `theme` as the light theme', () => {
    expect(theme).toBe(lightTheme)
    expect(lightTheme.palette.mode).toBe('light')
    expect(darkTheme.palette.mode).toBe('dark')
  })

  it('is exported from the package root too', () => {
    expect(root.lightTheme).toBe(lightTheme)
    expect(root.getTheme).toBe(getTheme)
  })

  it('resolves explicit modes and system against the given preference', () => {
    expect(resolveThemeMode('system', true)).toBe('dark')
    expect(resolveThemeMode('system', false)).toBe('light')
    expect(resolveThemeMode('light', true)).toBe('light')
    expect(resolveThemeMode('dark', false)).toBe('dark')
  })

  it('reads the OS preference when none is given', () => {
    mockMatchMedia(true)
    expect(systemPrefersDark()).toBe(false)
    expect(resolveThemeMode('system')).toBe('light')
    expect(getTheme('system')).toBe(lightTheme)

    mockMatchMedia(false)
    expect(systemPrefersDark()).toBe(true)
    expect(getTheme('system')).toBe(darkTheme)
  })

  it('falls back to dark without matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined)
    expect(systemPrefersDark()).toBe(true)
  })

  it('falls back to dark without a window (server render)', () => {
    vi.stubGlobal('window', undefined)
    expect(systemPrefersDark()).toBe(true)
  })

  it('picks the theme for a mode', () => {
    expect(getTheme('light')).toBe(lightTheme)
    expect(getTheme('dark')).toBe(darkTheme)
    expect(getTheme('system', true)).toBe(darkTheme)
    expect(getTheme('system', false)).toBe(lightTheme)
  })

  it('exposes the options so a host can extend a theme', () => {
    const custom = createTheme({ ...darkThemeOptions, shape: { borderRadius: 2 } })
    expect(custom.palette.primary.main).toBe(darkTheme.palette.primary.main)
    expect(custom.shape.borderRadius).toBe(2)
  })

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ] as const)('%s: colours links with primary in CssBaseline', (_mode, t) => {
    const overrides = t.components?.MuiCssBaseline?.styleOverrides as (t: Theme) => {
      a: { color: string }
    }
    expect(overrides(t).a.color).toBe(t.palette.primary.main)
  })

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ] as const)('%s: text, primary and status colours meet WCAG AA', (_mode, t) => {
    const { background, text, primary, secondary, error, warning, info, success } = t.palette
    for (const ground of [background.default, background.paper]) {
      expect(getContrastRatio(text.primary, ground)).toBeGreaterThanOrEqual(4.5)
      expect(getContrastRatio(text.secondary, ground)).toBeGreaterThanOrEqual(4.5)
      expect(getContrastRatio(primary.main, ground)).toBeGreaterThanOrEqual(4.5)
    }
    for (const c of [primary, secondary, error, warning, info, success]) {
      expect(getContrastRatio(c.contrastText, c.main)).toBeGreaterThanOrEqual(4.5)
      expect(getContrastRatio(c.contrastText, c.dark)).toBeGreaterThanOrEqual(4.5)
    }
  })
})
