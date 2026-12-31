import { describe, expect, it } from 'vitest'

import { agrippaDefinition, createDesignTheme, parseThemeDefinition } from '..'
import { devPortal } from './dev-portal'

const resolve = (id: string) => (id === 'agrippa' ? agrippaDefinition : undefined)
const modes = ['light', 'dark'] as const

describe('dev-portal definition', () => {
  it('sets the shell layout tokens (280 px nav, 65 px bar)', () => {
    for (const m of modes)
      expect(devPortal.modes[m].tokens?.layout).toEqual({ sideNavWidth: 280, topBarHeight: 65 })
  })

  it('extends agrippa, sets no MUI options and round-trips through JSON', () => {
    expect(devPortal.extends).toBe('agrippa')
    expect(parseThemeDefinition(devPortal)).toEqual(devPortal)
    expect(JSON.parse(JSON.stringify(devPortal))).toEqual(devPortal)
    for (const m of modes) expect(devPortal.modes[m].mui).toBeUndefined()
  })

  describe.each(modes)('%s', (mode) => {
    const theme = createDesignTheme(devPortal, mode, { resolve })
    const base = createDesignTheme(agrippaDefinition, mode)

    it('has the same MUI palette, shape, typography and components as agrippa', () => {
      for (const key of ['palette', 'shape', 'typography', 'components'] as const) {
        expect(JSON.parse(JSON.stringify(theme[key]))).toEqual(
          JSON.parse(JSON.stringify(base[key])),
        )
      }
    })

    it('holds the portal colours as named tokens', () => {
      const t = theme.tokens as Record<string, any>
      expect(t.environment.prod).toEqual({
        main: '#B3271E',
        background: '#FDECEA',
        border: '#F5B7B1',
      })
      expect(Object.keys(t.environment)).toEqual(['prod', 'staging', 'e2e', 'dev', 'local'])
      expect(t.health.inactive).toBe('#CBD5E1')
      expect(t.deployment.progressing).toBe('#2563EB')
      expect(t.chart).toHaveLength(6)
      expect(t.series.danger).toBe('#C2412D')
      expect(t.code.background).toBe('#0F1B26')
      expect(t.diagram.line).toBe('#5E7387')
    })

    it('keeps agrippa tokens it does not override', () => {
      expect(theme.tokens.status).toEqual(base.tokens.status)
    })
  })
})
