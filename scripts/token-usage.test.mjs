import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { OUTPUT, scan, scanSource, write } from './token-usage.mjs'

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
    })
    expect(JSON.parse(fs.readFileSync(write(dir), 'utf8')).dynamic).toEqual(['src/A/B.ts'])
  })

  it('the committed token-usage.json is current (run `yarn token-usage`)', () => {
    const committed = JSON.parse(fs.readFileSync(path.join(repo, OUTPUT), 'utf8'))
    expect(committed).toEqual(scan(repo))
  })
})
