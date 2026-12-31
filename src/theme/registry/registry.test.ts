import { describe, expect, it } from 'vitest'

import {
  getDesignTheme,
  getThemeDefinition,
  listThemes,
  registerTheme,
  themeIds,
  themes,
} from './index'
import { lightTheme } from '../theme'

describe('theme registry', () => {
  it('registers the built-in themes', () => {
    expect(themeIds()).toEqual(expect.arrayContaining(['agrippa', 'epic-tracker', 'dev-portal']))
    expect(themes.ids).toEqual(themeIds())
    expect(themes.all).toEqual(listThemes())
  })

  it('builds a theme with tokens per mode, cached', () => {
    const dark = getDesignTheme('epic-tracker', 'dark')
    expect(dark.palette.mode).toBe('dark')
    expect(dark.tokens).toBeDefined()
    expect(getDesignTheme('epic-tracker', 'dark')).toBe(dark)
    expect(getDesignTheme('agrippa').palette.primary.main).toBe(lightTheme.palette.primary.main)
  })

  it('resolves extends through the registry', () => {
    expect(getDesignTheme('dev-portal', 'light').palette.primary.main).toBe(
      lightTheme.palette.primary.main,
    )
  })

  it('registers a custom theme, and replacing one clears the cache', () => {
    registerTheme({
      id: 'acme',
      name: 'Acme',
      extends: 'agrippa',
      modes: { light: { mui: { palette: { primary: { main: '#112233' } } } }, dark: {} },
    })
    expect(getThemeDefinition('acme')?.name).toBe('Acme')
    expect(getDesignTheme('acme', 'light').palette.primary.main).toBe('#112233')
    registerTheme({
      id: 'acme',
      name: 'Acme 2',
      extends: 'agrippa',
      modes: { light: { mui: { palette: { primary: { main: '#445566' } } } }, dark: {} },
    })
    expect(getDesignTheme('acme', 'light').palette.primary.main).toBe('#445566')
  })

  it('throws on an unknown id', () => {
    expect(() => getDesignTheme('nope', 'light')).toThrow(/not registered/)
  })
})
