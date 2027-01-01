import { describe, expect, it } from 'vitest'

import { createDesignTheme, mergeDeep, resolveDesignMode } from './index'
import type { ThemeDefinition } from '../definition'

const base: ThemeDefinition = {
  id: 'base',
  name: 'Base',
  modes: {
    light: {
      mui: { palette: { primary: { main: '#2F72A3' } }, shape: { borderRadius: 8 } },
      tokens: { chart: ['#1', '#2'], status: { success: { main: '#0a0' } }, size: { base: 14 } },
    },
    dark: { mui: { palette: { primary: { main: '#90CAF9' } } }, tokens: { chart: ['#d1'] } },
  },
}
const child: ThemeDefinition = {
  id: 'child',
  name: 'Child',
  extends: 'base',
  modes: {
    light: { mui: { shape: { borderRadius: 2 } }, tokens: { chart: ['#9'], size: { row: 40 } } },
    dark: {},
  },
}
const resolve = (id: string) => [base, child].find((d) => d.id === id)

describe('createDesignTheme', () => {
  it('builds a MUI theme in the asked mode', () => {
    const light = createDesignTheme(base, 'light')
    const dark = createDesignTheme(base, 'dark')
    expect(light.palette.mode).toBe('light')
    expect(dark.palette.mode).toBe('dark')
    expect(light.palette.primary.main).toBe('#2F72A3')
    expect(dark.palette.primary.main).toBe('#90CAF9')
    expect(light.shape.borderRadius).toBe(8)
  })

  it('exposes tokens and the report alias as the same object', () => {
    const theme = createDesignTheme(base, 'light')
    expect(theme.tokens.status?.success.main).toBe('#0a0')
    expect(theme.report).toBe(theme.tokens)
  })

  it('has empty tokens when none are defined', () => {
    const theme = createDesignTheme({ ...base, modes: { light: {}, dark: {} } }, 'light')
    expect(theme.tokens).toEqual({})
  })

  it('resolves extends: child values win, the rest comes from the parent, arrays are replaced', () => {
    const theme = createDesignTheme(child, 'light', { resolve })
    expect(theme.palette.primary.main).toBe('#2F72A3')
    expect(theme.shape.borderRadius).toBe(2)
    expect(theme.tokens.chart).toEqual(['#9'])
    expect(theme.tokens.size).toEqual({ base: 14, row: 40 })
    expect(theme.tokens.status?.success.main).toBe('#0a0')
  })

  it('resolves a chain of more than two', () => {
    const grand: ThemeDefinition = { ...child, id: 'grand', extends: 'child' }
    const r = (id: string) => [base, child, grand].find((d) => d.id === id)
    expect(resolveDesignMode(grand, 'light', { resolve: r }).tokens?.size).toEqual({
      base: 14,
      row: 40,
    })
  })

  it('does not change its inputs', () => {
    const before = JSON.stringify([base, child])
    createDesignTheme(child, 'light', { resolve })
    expect(JSON.stringify([base, child])).toBe(before)
  })

  it('throws on an unknown parent', () => {
    expect(() => createDesignTheme(child, 'light')).toThrow(
      /extends "base", which is not registered/,
    )
  })

  it('throws on a cycle', () => {
    const a: ThemeDefinition = { ...base, id: 'a', extends: 'b' }
    const b: ThemeDefinition = { ...base, id: 'b', extends: 'a' }
    expect(() => createDesignTheme(a, 'light', { resolve: (id) => (id === 'a' ? a : b) })).toThrow(
      /cycle/,
    )
  })
})

describe('mergeDeep', () => {
  it('keeps the base when the override is undefined and replaces scalars', () => {
    expect(mergeDeep({ a: 1 }, undefined)).toEqual({ a: 1 })
    expect(mergeDeep({ a: 1, b: { c: 1 } }, { a: 2, b: { d: 3 } })).toEqual({
      a: 2,
      b: { c: 1, d: 3 },
    })
  })
})

describe('theme references', () => {
  const def = (style: unknown): ThemeDefinition =>
    ({
      id: 'ref',
      name: 'Ref',
      modes: {
        light: {
          mui: {
            components: {
              MuiButton: {
                styleOverrides: style,
                variants: [{ props: { size: 'small' }, style: { margin: '{spacing(2)}' } }],
              },
            },
          },
        },
        dark: {},
      },
    }) as unknown as ThemeDefinition

  it('resolves {path} and {spacing(n)} against the built theme', () => {
    const theme = createDesignTheme(
      def({
        root: {
          color: '{palette.primary.main}',
          padding: '{spacing(1)}',
          radius: '{shape.borderRadius}',
        },
      }),
      'light',
    )
    const button = theme.components?.MuiButton as any
    expect(button.styleOverrides.root.color).toBe(theme.palette.primary.main)
    expect(button.styleOverrides.root.padding).toBe(theme.spacing(1))
    expect(button.styleOverrides.root.radius).toBe(theme.shape.borderRadius)
    expect(button.variants[0].style.margin).toBe(theme.spacing(2))
  })
  it('leaves an unknown reference and ordinary strings as written', () => {
    const theme = createDesignTheme(
      def({
        root: { color: '{palette.nope.main}', content: 'a {b} c', border: '{palette.primary}' },
      }),
      'light',
    )
    const root = (theme.components?.MuiButton as any).styleOverrides.root
    expect(root.color).toBe('{palette.nope.main}')
    expect(root.content).toBe('a {b} c')
    expect(root.border).toBe('{palette.primary}')
  })
})
