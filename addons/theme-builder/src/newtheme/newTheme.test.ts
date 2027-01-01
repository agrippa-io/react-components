import { describe, expect, it } from 'vitest'
import { slugify, startNewTheme, validateNewTheme } from './newTheme'

const ids = ['agrippa', 'dev-portal']
const resolveMode = (base: string, mode: 'light' | 'dark') => ({
  mui: { palette: { mode, primary: { main: base } } },
})
const ok = { id: 'ocean', name: 'Ocean', base: 'agrippa', kind: 'extend' as const }

describe('validateNewTheme', () => {
  it('accepts a fresh id and name on a registered base', () => {
    expect(validateNewTheme(ok, ids)).toEqual({})
  })
  it('refuses an id outside the rule, a taken id, an empty name and an unknown base', () => {
    expect(validateNewTheme({ ...ok, id: 'Ocean 1' }, ids).id).toMatch(/lower-case/)
    expect(validateNewTheme({ ...ok, id: 'agrippa' }, ids).id).toMatch(/already/)
    expect(validateNewTheme({ ...ok, name: '  ' }, ids).name).toBeDefined()
    expect(validateNewTheme({ ...ok, base: 'nope' }, ids).base).toMatch(/not a registered/)
  })
})

describe('slugify', () => {
  it('makes an id from a name', () => {
    expect(slugify('My  Ocean Theme!')).toBe('my-ocean-theme')
    expect(slugify('42 Blue')).toBe('blue')
  })
})

describe('startNewTheme', () => {
  it('extends the base with an empty patch', () => {
    const d = startNewTheme(ok, { existingIds: ids, resolveMode })
    expect(d).toMatchObject({
      id: 'ocean',
      name: 'Ocean',
      base: 'agrippa',
      patch: { light: {}, dark: {} },
    })
  })
  it('a full copy puts every value of the base into the patch of each mode', () => {
    const d = startNewTheme({ ...ok, kind: 'copy' }, { existingIds: ids, resolveMode })
    expect(d.base).toBe('agrippa')
    expect(d.patch.light.mui).toMatchObject({ palette: { mode: 'light' } })
    expect(d.patch.dark.mui).toMatchObject({ palette: { mode: 'dark' } })
  })
  it('throws on invalid input', () => {
    expect(() =>
      startNewTheme({ ...ok, id: 'agrippa' }, { existingIds: ids, resolveMode }),
    ).toThrow(/already/)
  })
})
