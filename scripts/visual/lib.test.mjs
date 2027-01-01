import { describe, expect, it } from 'vitest'
import { Buffer } from 'node:buffer'
import {
  viewportsFrom,
  actualPath,
  baselinePath,
  matrixFrom,
  onlyTheme,
  themeFromArgs,
  same,
  selectStories,
  storyUrl,
} from './lib.mjs'

const MATRIX = [
  { theme: 'agrippa', mode: 'light' },
  { theme: 'agrippa', mode: 'dark' },
]

describe('story screenshots', () => {
  it('builds the matrix from the toolbar: every theme, light and dark, not system', () => {
    const globalTypes = {
      theme: { toolbar: { items: [{ value: 'all' }, { value: 'a' }, { value: 'b' }] } },
      mode: { toolbar: { items: [{ value: 'light' }, { value: 'dark' }, { value: 'system' }] } },
    }
    expect(matrixFrom(globalTypes)).toEqual([
      { theme: 'a', mode: 'light' },
      { theme: 'a', mode: 'dark' },
      { theme: 'b', mode: 'light' },
      { theme: 'b', mode: 'dark' },
    ])
    expect(matrixFrom(undefined)).toEqual([])
  })

  it('reads --theme and keeps only the cells of that theme', () => {
    expect(themeFromArgs(['--update'])).toBeUndefined()
    expect(themeFromArgs(['--update', '--theme', 'x'])).toBe('x')
    expect(themeFromArgs(['--theme=y'])).toBe('y')
    expect(() => themeFromArgs(['--theme'])).toThrow('needs a theme id')
    expect(() => themeFromArgs(['--theme', '--update'])).toThrow('needs a theme id')
    const m = [
      { theme: 'a', mode: 'light' },
      { theme: 'b', mode: 'light' },
      { theme: 'b', mode: 'dark' },
    ]
    expect(onlyTheme(m, undefined)).toBe(m)
    expect(onlyTheme(m, 'b')).toEqual(m.slice(1))
    expect(() => onlyTheme(m, 'c')).toThrow("no theme 'c'")
  })

  it('captures stories tagged visual, and skips !visual and docs and docs entries', () => {
    const index = {
      entries: {
        b: { id: 'b', type: 'story', tags: ['dev', 'visual'] },
        a: { id: 'a', type: 'story', tags: ['visual'] },
        map: { id: 'map', type: 'story', tags: ['dev'] },
        d: { id: 'd', type: 'docs', tags: ['visual'] },
      },
    }
    expect(selectStories(index)).toEqual(['a', 'b'])
  })

  it('sizes the capture by viewport tag', () => {
    const index = {
      entries: {
        a: { id: 'a', type: 'story', tags: ['visual', 'viewport-narrow'] },
        b: { id: 'b', type: 'story', tags: ['visual', 'viewport-desktop'] },
        c: { id: 'c', type: 'story', tags: ['visual'] },
      },
    }
    expect(viewportsFrom(index)).toEqual({
      a: { width: 390, height: 800 },
      b: { width: 1280, height: 800 },
      c: { width: 800, height: 600 },
    })
  })

  it('lays baselines out per theme and mode', () => {
    expect(baselinePath('/r', MATRIX[1], 'x--y')).toBe('/r/__screenshots__/agrippa/dark/x--y.png')
    expect(actualPath('/r', MATRIX[0], 'x--y')).toBe(
      '/r/test-results/visual/agrippa/light/x--y.png',
    )
  })

  it('selects the theme and mode through globals', () => {
    expect(storyUrl('http://h', 'a--b', MATRIX[1])).toBe(
      'http://h/iframe.html?id=a--b&viewMode=story&globals=theme%3Aagrippa%3Bmode%3Adark',
    )
  })

  it('allows no difference', () => {
    expect(same(Buffer.from([1, 2]), Buffer.from([1, 2]))).toBe(true)
    expect(same(Buffer.from([1, 2]), Buffer.from([1, 3]))).toBe(false)
    expect(same(Buffer.from([1]), Buffer.from([1, 2]))).toBe(false)
  })
})
