import { registerTheme, themeIds, agrippaDefinition } from '../theme'
import {
  THEME_STORAGE_KEY,
  loadGlobals,
  modeToolbarItems,
  resolveGlobals,
  saveGlobals,
  themeToolbarItems,
} from './themeToolbar'

const memory = () => {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  }
}

describe('themeToolbar', () => {
  it('lists every registered theme, including one registered later', () => {
    expect(themeToolbarItems().map((i) => i.value)).toEqual(themeIds())
    expect(themeIds()).toEqual(expect.arrayContaining(['agrippa', 'epic-tracker', 'dev-portal']))
    registerTheme({ ...agrippaDefinition, id: 'draft-x' })
    expect(themeToolbarItems().map((i) => i.value)).toContain('draft-x')
  })

  it('offers light, dark and system', () => {
    expect(modeToolbarItems().map((i) => i.value)).toEqual(['light', 'dark', 'system'])
  })

  it('falls back to the defaults for unknown values', () => {
    expect(resolveGlobals({ theme: 'nope', mode: 'sepia' })).toEqual({
      theme: 'agrippa',
      mode: 'light',
    })
    expect(resolveGlobals({ theme: 'epic-tracker', mode: 'dark' })).toEqual({
      theme: 'epic-tracker',
      mode: 'dark',
    })
  })

  it('round-trips through storage and survives bad data or a missing store', () => {
    const storage = memory()
    saveGlobals({ theme: 'epic-tracker', mode: 'system' }, storage)
    expect(loadGlobals(storage)).toEqual({ theme: 'epic-tracker', mode: 'system' })
    storage.setItem(THEME_STORAGE_KEY, '{bad')
    expect(loadGlobals(storage)).toEqual({ theme: 'agrippa', mode: 'light' })
    expect(loadGlobals(undefined)).toEqual({ theme: 'agrippa', mode: 'light' })
    expect(() => saveGlobals({ theme: 'agrippa', mode: 'dark' }, undefined)).not.toThrow()
    const failing = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota')
      },
    }
    expect(() => saveGlobals({ theme: 'agrippa', mode: 'dark' }, failing)).not.toThrow()
  })
})
