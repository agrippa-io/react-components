import { describe, expect, it } from 'vitest'
import { createDraft, setValue } from '../draft'
import { exportFile, exportJson, exportTs, identifierOf, importJson } from './transfer'

const draft = setValue(
  createDraft({ id: 'my-theme', name: 'My theme', base: 'agrippa' }),
  'light',
  ['mui', 'palette', 'primary', 'main'],
  '#123456',
)

describe('transfer', () => {
  it('camel-cases the id', () => {
    expect(identifierOf('my-theme-2')).toBe('myTheme2')
    expect(identifierOf('plain')).toBe('plain')
  })

  it('exports JSON that imports back to the same draft', () => {
    const r = importJson(exportJson(draft), ['agrippa'], 'agrippa')
    expect(r).toEqual({ ok: true, draft: { ...draft, linked: [] } })
  })

  it('exports TypeScript with the constant and the createDesignTheme calls', () => {
    const ts = exportTs(draft)
    expect(ts).toContain('export const myTheme: ThemeDefinition = {')
    expect(ts).toContain('"main": "#123456"')
    expect(ts).toContain("createDesignTheme(myTheme, 'dark'")
  })

  it('names the file by format', () => {
    expect(exportFile(draft, 'json').filename).toBe('my-theme.json')
    expect(exportFile(draft, 'ts')).toMatchObject({
      filename: 'my-theme.ts',
      mime: 'text/typescript',
    })
  })

  it('reports invalid JSON and schema problems', () => {
    expect(importJson('{', ['agrippa'], 'agrippa')).toMatchObject({ ok: false })
    const r = importJson(
      '{"id":"Bad","name":"x","modes":{"light":{},"dark":{}}}',
      ['agrippa'],
      'agrippa',
    )
    expect(r).toMatchObject({ ok: false, issues: [{ path: 'id' }] })
  })

  it('uses the fallback base without extends and rejects an unknown base', () => {
    const plain = '{"id":"a","name":"A","modes":{"light":{},"dark":{}}}'
    expect(importJson(plain, ['agrippa', 'x'], 'x')).toMatchObject({
      ok: true,
      draft: { base: 'x' },
    })
    const r = importJson(
      '{"id":"a","name":"A","extends":"nope","modes":{"light":{},"dark":{}}}',
      ['agrippa'],
      'agrippa',
    )
    expect(r).toMatchObject({ ok: false, issues: [{ path: 'extends' }] })
  })
})
