import { describe, expect, it } from 'vitest'

import { parseThemeDefinition, themeDefinitionSchema } from './index'

const mode = {
  mui: { palette: { mode: 'light', primary: { main: '#2F72A3' } }, shape: { borderRadius: 8 } },
  tokens: {
    status: {
      success: { main: '#2E7D32', contrastText: '#fff', background: '#E8F5E9', border: '#A5D6A7' },
    },
    chart: ['#2F72A3', '#B45309'],
    surface: { page: '#fff' },
    line: { default: '#ddd' },
    font: { body: '"Roboto", sans-serif' },
    size: { base: 13.125, row: '40px' },
    environment: { prod: '#B71C1C' },
  },
}
const definition = { id: 'agrippa', name: 'Agrippa', modes: { light: mode, dark: { ...mode } } }

describe('themeDefinitionSchema', () => {
  it('accepts a full definition and round-trips through JSON', () => {
    const parsed = parseThemeDefinition(definition)
    expect(parsed).toEqual(definition)
    expect(parseThemeDefinition(JSON.parse(JSON.stringify(parsed)))).toEqual(parsed)
  })

  it('accepts extends and empty modes', () => {
    expect(
      parseThemeDefinition({
        id: 'dev-portal',
        name: 'Portal',
        extends: 'agrippa',
        modes: { light: {}, dark: {} },
      }).extends,
    ).toBe('agrippa')
  })

  it.each([
    ['a bad id', { ...definition, id: 'Not Valid' }],
    ['an empty name', { ...definition, name: '' }],
    ['a bad extends', { ...definition, extends: 'X' }],
    ['a missing mode', { ...definition, modes: { light: mode } }],
    [
      'a function in the MUI options',
      { ...definition, modes: { ...definition.modes, light: { mui: { fn: () => 1 } } } },
    ],
    [
      'a non-finite number',
      { ...definition, modes: { ...definition.modes, light: { mui: { a: Infinity } } } },
    ],
    [
      'a status tone without main',
      { ...definition, modes: { ...definition.modes, light: { tokens: { status: { x: {} } } } } },
    ],
  ])('rejects %s', (_name, input) => {
    expect(themeDefinitionSchema.safeParse(input).success).toBe(false)
  })

  it('accepts nested JSON values in the MUI options', () => {
    const input = {
      ...definition,
      modes: { ...definition.modes, light: { mui: { a: [1, 'b', null, true, { c: 2 }] } } },
    }
    expect(themeDefinitionSchema.safeParse(input).success).toBe(true)
  })
})
