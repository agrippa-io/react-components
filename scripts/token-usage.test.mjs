import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { DOC, OUTPUT, literalsMarkdown, scan, scanLiterals, scanSource, totals, write } from './token-usage.mjs'

const repo = path.resolve(import.meta.dirname, '..')

describe('token usage scan', () => {
  it('finds direct reads, sx string paths and skips palette methods', () => {
    const { reads, dynamic } = scanSource(`
      const a = theme.palette.primary.main
      const b = theme.tokens.status.ok
      const c = theme.palette.getContrastText(x)
      <Box sx={{ color: 'text.secondary', bgcolor: "background.paper" }} />
      <Typography color="error.main" />
      const d = { color: 'inherit' }
    `)
    expect(reads.sort()).toEqual([
      'palette.background.paper',
      'palette.error.main',
      'palette.primary.main',
      'palette.text.secondary',
      'tokens.status.ok',
    ])
    expect(dynamic).toBe(false)
  })

  it('reports a computed path instead of guessing', () => {
    expect(scanSource('theme.tokens[name]').dynamic).toBe(true)
    expect(scanSource('theme.palette.primary[tone]').dynamic).toBe(true)
    expect(scanSource('theme.palette[k]').reads).toEqual([])
  })

  it('scans a tree, ignoring tests, stories and declarations', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'usage-'))
    fs.mkdirSync(path.join(dir, 'src/A'), { recursive: true })
    fs.mkdirSync(path.join(dir, 'addons/theme-builder'), { recursive: true })
    const put = (f, t) => fs.writeFileSync(path.join(dir, 'src/A', f), t)
    put('A.tsx', 'theme.palette.primary.main')
    put('B.ts', 'theme.tokens[x]')
    put('A.test.tsx', 'theme.palette.error.main')
    put('A.story.tsx', 'theme.palette.error.main')
    put('a.d.ts', 'theme.palette.error.main')
    put('notes.md', 'theme.palette.error.main')
    expect(scan(dir)).toEqual({
      usage: { 'palette.primary.main': ['src/A/A.tsx'] },
      dynamic: ['src/A/B.ts'],
      literals: {},
    })
    expect(JSON.parse(fs.readFileSync(write(dir), 'utf8')).dynamic).toEqual(['src/A/B.ts'])
  })

  it('counts literal colours, font sizes and radii, not comments or zero', () => {
    expect(
      scanLiterals(`
      // color: '#fff'
      /* fontSize: 9 */
      const a = { color: '#1a2b3c', bg: 'rgba(0,0,0,.5)', fontSize: 12, borderRadius: '4px' }
      <Box sx={{ fontSize: '0.75rem', borderRadius: 0 }} fontSize={14} />
      const b = { fontSize: theme.typography.body2.fontSize, borderRadius: theme.shape.borderRadius }
    `),
    ).toEqual({ colors: 2, fontSizes: 3, radii: 1 })
  })

  it('writes the report, worst file first', () => {
    const literals = { 'src/a.ts': { colors: 1, fontSizes: 0, radii: 0 }, 'src/b.ts': { colors: 2, fontSizes: 1, radii: 1 } }
    expect(totals(literals)).toEqual({ files: 2, colors: 3, fontSizes: 1, radii: 1 })
    const md = literalsMarkdown(literals)
    expect(md).toContain('**2 files, 5 literals**')
    expect(md.indexOf('src/b.ts')).toBeLessThan(md.indexOf('src/a.ts'))
  })

  it('the committed literals report is current', () => {
    expect(fs.readFileSync(path.join(repo, DOC), 'utf8')).toBe(literalsMarkdown(scan(repo).literals))
  })

  it('the committed token-usage.json is current (run `yarn token-usage`)', () => {
    const committed = JSON.parse(fs.readFileSync(path.join(repo, OUTPUT), 'utf8'))
    expect(committed).toEqual(scan(repo))
  })
})
