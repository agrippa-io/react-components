import { describe, expect, it } from 'vitest'
import { loadThemeFiles } from './themeFiles'
import { themeIds } from './registry'

const def = (id: string) => ({ id, name: id, extends: 'agrippa', modes: { light: {}, dark: {} } })

describe('loadThemeFiles', () => {
  it('validates each module in file-name order, default export or not', () => {
    const out = loadThemeFiles({ '../b.json': { default: def('b') }, '../a.json': def('a') })
    expect(out.map((d) => d.id)).toEqual(['a', 'b'])
  })

  it('names the file that is not a valid definition', () => {
    expect(() => loadThemeFiles({ '../bad.json': { default: { id: 1 } } })).toThrow(/bad\.json/)
  })

  it('loads nothing while src/themes has no files', () => {
    expect(themeIds()).toEqual(['agrippa', 'epic-tracker', 'dev-portal'])
  })
})
