import { registerTheme, themeIds, agrippaDefinition } from '../theme'
import {
  THEME_STORAGE_KEY,
  loadGlobals,
  modeToolbarItems,
  resolveGlobals,
  saveGlobals,
  themeToolbarItems,
  gridCells,
  ALL_THEMES,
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
    expect(themeToolbarItems().map((i) => i.value)).toEqual([...themeIds(), 'all'])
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
      split: 'off',
    })
    expect(resolveGlobals({ theme: 'epic-tracker', mode: 'dark' })).toEqual({
      theme: 'epic-tracker',
      mode: 'dark',
      split: 'off',
    })
  })

  it('round-trips through storage and survives bad data or a missing store', () => {
    const storage = memory()
    saveGlobals({ theme: 'epic-tracker', mode: 'system' }, storage)
    expect(loadGlobals(storage)).toEqual({ theme: 'epic-tracker', mode: 'system', split: 'off' })
    storage.setItem(THEME_STORAGE_KEY, '{bad')
    expect(loadGlobals(storage)).toEqual({ theme: 'agrippa', mode: 'light', split: 'off' })
    expect(loadGlobals(undefined)).toEqual({ theme: 'agrippa', mode: 'light', split: 'off' })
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

describe('side by side (4.2)', () => {
  it('offers All themes last and keeps it through resolveGlobals', () => {
    const items = themeToolbarItems()
    expect(items[items.length - 1]).toEqual({ value: ALL_THEMES, title: 'All themes' })
    expect(resolveGlobals({ theme: 'all', split: 'on' })).toMatchObject({
      theme: 'all',
      split: 'on',
    })
    expect(resolveGlobals({ split: 'x' }).split).toBe('off')
  })

  it('makes one labelled cell per theme in the selected mode', () => {
    const cells = gridCells({ mode: 'dark', split: 'off' })
    expect(cells.map((c) => c.theme)).toEqual(themeIds())
    expect(cells.every((c) => c.mode === 'dark')).toBe(true)
    expect(cells[0].label).toBe(`${themeIds()[0]} · dark`)
  })

  it('makes a light and a dark cell per theme with split on', () => {
    const cells = gridCells({ mode: 'light', split: 'on' }, ['a', 'b'])
    expect(cells.map((c) => c.label)).toEqual(['a · light', 'a · dark', 'b · light', 'b · dark'])
  })
})
