import { describe, expect, it } from 'vitest'
import { createDraft, getValue, setValue } from '../draft'
import {
  exportDtcg,
  exportFigma,
  exportTokensFile,
  formatColor,
  importDtcg,
  importFigma,
  importTokens,
  parseColor,
} from './interchange'

const base = createDraft({ id: 'my-theme', name: 'My theme', base: 'agrippa' })
const draft = setValue(base, 'light', ['mui', 'palette', 'primary', 'main'], '#123456')
const primary = ['mui', 'palette', 'primary', 'main']

describe('interchange', () => {
  it('parses and formats colours', () => {
    expect(parseColor('#fff')).toEqual({ r: 1, g: 1, b: 1, a: 1 })
    expect(parseColor('rgba(255, 0, 0, 0.5)')).toEqual({ r: 1, g: 0, b: 0, a: 0.5 })
    expect(parseColor('red')).toBeNull()
    expect(formatColor({ r: 1, g: 0, b: 0, a: 0.5 })).toBe('#ff000080')
    expect(formatColor(parseColor('#123456')!)).toBe('#123456')
  })

  it('exports W3C tokens per mode with types', () => {
    const t = JSON.parse(exportDtcg(draft))
    expect(t.light.mui.palette.primary.main).toEqual({ $type: 'color', $value: '#123456' })
    expect(t.dark.mui.palette.primary.main.$type).toBe('color')
    expect(JSON.stringify(t)).toContain('"$type":"number"')
  })

  it('round-trips W3C tokens', () => {
    const r = importDtcg(exportDtcg(draft), base)
    expect(r.ok).toBe(true)
    if (r.ok) expect(getValue(r.draft, 'light', primary)).toBe('#123456')
  })

  it('resolves aliases and rejects non-token paths and bad input', () => {
    const ok = importDtcg(
      JSON.stringify({
        light: {
          mui: {
            palette: {
              primary: { main: { $value: '{mui.palette.secondary.main}' } },
              secondary: { main: { $value: '#010203' } },
            },
          },
        },
      }),
      base,
    )
    expect(ok.ok && getValue(ok.draft, 'light', primary)).toBe('#010203')
    expect(
      importDtcg(JSON.stringify({ light: { mui: { components: { a: { $value: 1 } } } } }), base),
    ).toMatchObject({ ok: false })
    expect(importDtcg('{', base)).toMatchObject({ ok: false })
    expect(importDtcg('{"x":1}', base)).toMatchObject({ ok: false })
    expect(
      importDtcg(JSON.stringify({ dark: { tokens: { a: { $value: '{nope}' } } } }), base),
    ).toMatchObject({ ok: false })
  })

  it('exports and round-trips Figma variables', () => {
    const f = JSON.parse(exportFigma(draft))
    const v = f.variables.find((x: { name: string }) => x.name === 'mui/palette/primary/main')
    expect(v.resolvedType).toBe('COLOR')
    expect(v.valuesByMode.light.r).toBeCloseTo(0x12 / 255)
    expect(f.modes).toEqual(['light', 'dark'])
    const r = importFigma(exportFigma(draft), base)
    expect(r.ok && getValue(r.draft, 'light', primary)).toBe('#123456')
  })

  it('rejects bad Figma input', () => {
    expect(importFigma('{"a":1}', base)).toMatchObject({ ok: false })
    expect(importFigma('{', base)).toMatchObject({ ok: false })
    expect(importFigma('{"variables":[1]}', base)).toMatchObject({ ok: false })
    expect(
      importFigma('{"variables":[{"name":"mui/palette/x","valuesByMode":{"light":true}}]}', base),
    ).toMatchObject({ ok: false })
    expect(
      importFigma('{"variables":[{"name":"mui/components/x","valuesByMode":{"light":1}}]}', base),
    ).toMatchObject({ ok: false })
  })

  it('names files and detects the format', () => {
    expect(exportTokensFile(draft, 'dtcg').filename).toBe('my-theme.tokens.json')
    expect(exportTokensFile(draft, 'figma').filename).toBe('my-theme.figma.json')
    const r = importTokens(exportFigma(draft), base)
    expect(r.ok && r.applied).toBeGreaterThan(0)
    expect(importTokens(exportDtcg(draft), base).ok).toBe(true)
  })

  it('exchanges arrays, font families, rgb colours and Figma colour objects', () => {
    let d = setValue(base, 'light', ['tokens', 'chart', 0], '#111111')
    d = setValue(d, 'light', ['tokens', 'font', 'body'], 'Inter, sans-serif')
    d = setValue(d, 'light', ['mui', 'palette', 'text', 'primary'], 'rgb(1, 2, 3)')
    const t = JSON.parse(exportDtcg(d))
    expect(t.light.tokens.chart['0']).toEqual({ $type: 'color', $value: '#111111' })
    expect(t.light.tokens.font.body.$type).toBe('fontFamily')
    const back = importDtcg(exportDtcg(d), base)
    expect(back.ok && getValue(back.draft, 'light', ['tokens', 'chart', 0])).toBe('#111111')
    const figma = importFigma(
      JSON.stringify({
        variables: [
          { name: 'mui/palette/primary/main', valuesByMode: { dark: { r: 1, g: 0, b: 0 } } },
        ],
      }),
      base,
    )
    expect(figma.ok && getValue(figma.draft, 'dark', primary)).toBe('#ff0000')
  })

  it('reads alpha colours, skips non-object tokens and maps numeric Figma names', () => {
    expect(parseColor('#11223344')).toMatchObject({ a: 0x44 / 255 })
    expect(importDtcg('{"light":{"a":1}}', base)).toMatchObject({ ok: true, applied: 0 })
    const d = setValue(base, 'light', ['tokens', 'chart', 1], '#222222')
    const r = importFigma(exportFigma(d), base)
    expect(r.ok && getValue(r.draft, 'light', ['tokens', 'chart', 1])).toBe('#222222')
  })
})
