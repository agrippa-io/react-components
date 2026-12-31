import { describe, expect, it } from 'vitest'
import { getContrastRatio } from '@mui/material/styles'

import { getDesignTheme, listThemes } from './registry'

const AA = 4.5

/**
 * Pairs that fail AA today. The colours are not changed (this program changes no
 * pixel): each is listed with its measured ratio, and a follow-up tracks it.
 * Key: `<theme>/<mode>/<pair>`.
 */
const knownExceptions: Record<string, number> = {
  'epic-tracker/light/info.contrastText on info.main': 3.86,
  'epic-tracker/dark/secondary.contrastText on secondary.dark': 4.36,
}

type Pair = { name: string; fg: string; bg: string }

const pairsOf = (id: string, mode: 'light' | 'dark'): Pair[] => {
  const t = getDesignTheme(id, mode)
  const { background, text, primary, secondary, error, warning, info, success } = t.palette
  const pairs: Pair[] = []
  for (const [gname, ground] of [
    ['default', background.default],
    ['paper', background.paper],
  ] as const) {
    pairs.push({ name: `text.primary on ${gname}`, fg: text.primary, bg: ground })
    pairs.push({ name: `text.secondary on ${gname}`, fg: text.secondary, bg: ground })
    pairs.push({ name: `primary.main on ${gname}`, fg: primary.main, bg: ground })
  }
  const named = { primary, secondary, error, warning, info, success }
  for (const [name, c] of Object.entries(named)) {
    pairs.push({ name: `${name}.contrastText on ${name}.main`, fg: c.contrastText, bg: c.main })
    pairs.push({ name: `${name}.contrastText on ${name}.dark`, fg: c.contrastText, bg: c.dark })
  }
  for (const [name, tone] of Object.entries(t.tokens?.status ?? {})) {
    if (tone.contrastText)
      pairs.push({
        name: `status.${name} contrastText on main`,
        fg: tone.contrastText,
        bg: tone.main,
      })
    if (tone.background) {
      pairs.push({ name: `status.${name} main on background`, fg: tone.main, bg: tone.background })
      pairs.push({ name: `status.${name} main on paper`, fg: tone.main, bg: background.paper })
    }
  }
  return pairs
}

const cases = listThemes().flatMap((d) =>
  (['light', 'dark'] as const).flatMap((mode) =>
    pairsOf(d.id, mode).map((p) => [`${d.id}/${mode}/${p.name}`, p] as const),
  ),
)

describe('contrast: every registered theme and mode meets WCAG AA', () => {
  it('covers every registered theme in both modes', () => {
    expect(listThemes().length).toBeGreaterThanOrEqual(3)
    expect(cases.length).toBeGreaterThan(50)
  })

  it.each(cases)('%s', (key, p) => {
    const ratio = getContrastRatio(p.fg, p.bg)
    if (key in knownExceptions) {
      // The exception records today's ratio; it must not get worse, and is removed once fixed.
      expect(ratio).toBeLessThan(AA)
      expect(ratio).toBeGreaterThanOrEqual(knownExceptions[key] - 0.01)
    } else {
      expect(ratio, `${key}: ${p.fg} on ${p.bg}`).toBeGreaterThanOrEqual(AA)
    }
  })
})
