import { describe, expect, it } from 'vitest'

import { createDesignTheme, parseThemeDefinition } from '..'
import snapshot from './createAppTheme.snapshot.json'
import { epicTracker } from './epic-tracker'

const modes = ['light', 'dark'] as const
const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value))

describe('epic-tracker definition', () => {
  it('sets the shell layout tokens (232 px nav, 64 px bar)', () => {
    for (const m of modes)
      expect(epicTracker.modes[m].tokens?.layout).toEqual({ sideNavWidth: 232, topBarHeight: 64 })
  })

  it('passes its schema and round-trips through JSON', () => {
    expect(parseThemeDefinition(epicTracker)).toEqual(epicTracker)
    expect(JSON.parse(JSON.stringify(epicTracker))).toEqual(epicTracker)
  })

  describe.each(modes)('%s', (mode) => {
    const theme = createDesignTheme(epicTracker, mode)
    const expected = snapshot[mode]

    it.each(['palette', 'shape', 'typography', 'components'] as const)(
      'matches the createAppTheme snapshot: %s',
      (key) => {
        expect(plain(theme[key])).toEqual(expected[key])
      },
    )

    it('carries the IBM Plex fonts and the 13.125 px base size', () => {
      expect(theme.typography.fontSize).toBe(13.125)
      expect(theme.tokens.font).toEqual(expected.report.fonts)
      expect(theme.tokens.font?.sans).toContain('IBM Plex Sans')
    })

    it('holds every token of the snapshot (six status tones, chart, limit)', () => {
      const r = expected.report
      const t = theme.tokens
      expect(Object.keys(t.status ?? {})).toHaveLength(6)
      for (const [name, tone] of Object.entries(r.status)) {
        expect(t.status?.[name]).toEqual({ main: tone.fg, background: tone.bg })
      }
      expect(t.chart).toEqual([r.chart.estimate, r.chart.actual])
      expect(t.surface).toEqual({ page: r.bg, panel: r.surface })
      expect(t.line).toEqual({ default: r.line })
      expect(t.text).toEqual({ primary: r.fg, muted: r.muted })
      expect(t.accent).toBe(r.accent)
      expect(t.limit).toBe(r.limit)
    })

    it('aliases report to tokens', () => {
      expect(theme.report).toBe(theme.tokens)
    })
  })
})
