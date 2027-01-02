import { describe, expect, it } from 'vitest'
import * as fx from './groupB'

const builders = Object.entries(fx).filter(([name]) => name.startsWith('build')) as [
  string,
  {
    (o?: object, i?: number): unknown
    list: (n: number, o?: object) => unknown[]
    reset: () => void
  },
][]

/** Drops the callbacks, which differ per call. */
const plain = (value: unknown): unknown => JSON.parse(JSON.stringify(value))

describe('tracker group B fixtures', () => {
  it('exports every builder', () => {
    expect(builders).toHaveLength(53)
  })

  it.each(builders)('%s builds, lists, overrides and resets', (_name, build) => {
    build.reset()
    const first = build() as object
    expect(first).toBeTruthy()
    expect(plain(build({}, 1))).toEqual(plain(first))
    expect(build.list(2)).toHaveLength(2)
    expect(plain(build.list(1, {})[0])).toEqual(plain(first))
    expect(build({ extra: 1 } as object)).toMatchObject({ extra: 1 })
  })

  it('calls the callback props', () => {
    fx.buildRunShellListProps().onSelect('x')
    fx.buildRunControlsProps().onAction('stop')
    fx.buildRunFiltersProps().onChange({})
    fx.buildContributionGraphProps().onRangeChange('week')
    fx.buildMergeGraphViewProps().onFilterChange({})
    fx.buildMergeGraphViewProps().onShowLanes()
    fx.buildPlayAllButtonProps().onClick()
    const d = fx.buildPlayAllDialogProps()
    d.onRecommendedChange(true)
    d.onToggle('a', true)
    d.onConfirm()
    d.onClose()
    fx.buildWorkGraphProps().onReorder?.([])
    fx.buildProposalCompareProps().onOtherChange('x')
    fx.buildMergeEdgesSectionProps().onAdd('a', 'b')
    fx.buildMergeEdgesSectionProps().onRemove('a', 'b')
  })
})
