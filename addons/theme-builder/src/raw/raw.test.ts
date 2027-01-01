import { describe, expect, it } from 'vitest'
import { createDraft, setValue } from '../draft'
import { parseRaw, printRaw } from './raw'

const draft = setValue(
  createDraft({ id: 'mine', name: 'Mine', base: 'agrippa' }),
  'light',
  ['mui', 'palette', 'primary', 'main'],
  '#f00',
)

describe('raw', () => {
  it('prints the definition with extends, and the patch bare', () => {
    expect(JSON.parse(printRaw(draft, 'definition')).extends).toBe('agrippa')
    expect(JSON.parse(printRaw(draft, 'patch')).light.mui.palette.primary.main).toBe('#f00')
  })

  it('round-trips both views', () => {
    for (const view of ['definition', 'patch'] as const) {
      const r = parseRaw(printRaw(draft, view), view)
      expect(r.ok && r.edit(draft)).toEqual(draft)
    }
  })

  it('applies an edited definition: id, name, base and patch', () => {
    const r = parseRaw(
      JSON.stringify({ id: 'x', name: 'X', extends: 'dev-portal', modes: { light: {}, dark: {} } }),
      'definition',
    )
    expect(r.ok && r.edit(draft)).toMatchObject({ id: 'x', name: 'X', base: 'dev-portal' })
  })

  it('keeps the base when the definition has no extends', () => {
    const r = parseRaw(
      JSON.stringify({ id: 'x', name: 'X', modes: { light: {}, dark: {} } }),
      'definition',
    )
    expect(r.ok && r.edit(draft).base).toBe('agrippa')
  })

  it('reports invalid JSON at the root', () => {
    expect(parseRaw('{', 'patch')).toMatchObject({ ok: false, issues: [{ path: '(root)' }] })
  })

  it('names schema problems by path', () => {
    const r = parseRaw(
      JSON.stringify({ id: 'Bad', name: 'X', modes: { light: {}, dark: {} } }),
      'definition',
    )
    expect(r).toMatchObject({ ok: false, issues: [{ path: 'id' }] })
    const p = parseRaw(JSON.stringify({ light: { tokens: 5 }, dark: {} }), 'patch')
    expect(p).toMatchObject({ ok: false, issues: [{ path: 'light.tokens' }] })
    expect(parseRaw('[]', 'patch')).toMatchObject({ ok: false, issues: [{ path: '(root)' }] })
  })
})
