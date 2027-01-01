import fs from 'node:fs'
import path from 'node:path'

import { GUIDE } from './guide'

const doc = fs.readFileSync(path.join(process.cwd(), 'docs/theme-builder.md'), 'utf8')
const images = () => [...doc.matchAll(/!\[[^\]]*\]\((theme-builder\/[^)]+)\)/g)].map((m) => m[1])

describe('designer guide', () => {
  it('covers the four jobs in order', () => {
    expect(GUIDE.map((s) => s.id)).toEqual(['change', 'new', 'share', 'hand-over'])
    for (const section of GUIDE) expect(section.steps.length).toBeGreaterThan(0)
  })

  it('has every picture of the document on disk', () => {
    expect(images().length).toBeGreaterThanOrEqual(5)
    for (const file of images())
      expect(fs.existsSync(path.join(process.cwd(), 'docs', file))).toBe(true)
  })

  it('uses in the page only pictures the document also shows', () => {
    const named = GUIDE.flatMap((s) => s.steps.map((st) => st.image)).filter(Boolean)
    expect(named.length).toBeGreaterThan(0)
    for (const url of named) {
      const file = String(url).split('/').pop()!.replace(/\?.*/, '')
      expect(images().some((i) => i.endsWith(file))).toBe(true)
    }
  })
})
