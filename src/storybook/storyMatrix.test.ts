import { themeIds } from '../theme'
import { storyMatrix } from './storyMatrix'

describe('storyMatrix', () => {
  it('gives each theme a light and a dark cell, without system', () => {
    expect(storyMatrix(['a', 'b'])).toEqual([
      { theme: 'a', mode: 'light' },
      { theme: 'a', mode: 'dark' },
      { theme: 'b', mode: 'light' },
      { theme: 'b', mode: 'dark' },
    ])
  })

  it('covers every registered theme', () => {
    const cells = storyMatrix(themeIds())
    for (const id of themeIds()) expect(cells.filter((c) => c.theme === id)).toHaveLength(2)
  })
})
