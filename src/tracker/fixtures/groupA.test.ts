import { describe, expect, it } from 'vitest'
import * as fx from './groupA'

describe('tracker group A fixtures', () => {
  const builders = Object.entries(fx) as [string, typeof fx.buildLinkItem][]

  it('exports builders that give an item, a list and an override', () => {
    expect(builders.length).toBeGreaterThan(30)
    for (const [name, build] of builders) {
      const one = build()
      expect(one, name).toBeTruthy()
      expect(build.list(2), name).toHaveLength(2)
      expect(build({}, 3), name).toBeTruthy()
    }
  })

  it('applies overrides and keeps ids stable', () => {
    expect(fx.buildEpicCardItem({ title: 'Other' }).title).toBe('Other')
    expect(fx.buildStepRefListItem({}, 2).stepId).toBe('demo-1:1.2')
    expect(fx.buildStageRefListItem({}, 1).stageId).toBe('demo-1:01')
    expect(fx.buildStageGroups().completed[0]?.closedOn).toBe('2026-01-10')
  })

  it('calls the controls callbacks', () => {
    const controls = fx.buildEstimateControls()
    expect(controls.onModelChange('x')).toBeUndefined()
    expect(controls.onEffortChange('x')).toBeUndefined()
  })
})
