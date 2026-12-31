import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JavaScript preset
import { managerEntries, previewAnnotations } from '../preset.js'

describe('preset', () => {
  it('adds the manager and preview entries after the existing ones', () => {
    expect(managerEntries(['a'])).toEqual([
      'a',
      expect.stringMatching(/theme-builder\/manager\.tsx$/),
    ])
    expect(previewAnnotations(['b'])).toEqual([
      'b',
      expect.stringMatching(/theme-builder\/preview\.ts$/),
    ])
  })

  it('works with no earlier entries', () => {
    expect(managerEntries()).toHaveLength(1)
    expect(previewAnnotations()).toHaveLength(1)
  })
})
