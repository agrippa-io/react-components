import { createTheme } from '@mui/material/styles'
import { describe, expect, it } from 'vitest'

import { formatMinutes } from '../format'
import { statusTone } from '../molecules/shared'
import {
  buildEstimateChartStage,
  buildEstimateChartStep,
  buildWorkGraphPriority,
} from '../fixtures'
import {
  buildGrid,
  cellTitle,
  kindRows,
  levelOf,
  localDay,
  noKinds,
} from './ContributionGraph/grid'
import {
  groupMarkers,
  headline,
  markerLabel,
  niceScale,
  overUnder,
  timeLabel,
} from './EstimateChart/scale'
import {
  buildEstimateSeries,
  coveredMinutes,
  stageTotalEstimate,
  stepCredits,
  workedIntervals,
} from './EstimateChart/series'
import { layoutGraph } from './WorkGraph/layout'
import { metricFigures, metricTallies } from './WorkGraph/metrics'
import {
  deleteStage,
  dropOn,
  insertStage,
  moveToStage,
  placeOf,
  stageRange,
  stageRefusal,
} from './WorkGraph/reorder'

const at = (h: number) => new Date(Date.UTC(2026, 10, 2, h)).toISOString()
const ms = (h: number) => Date.parse(at(h))

describe('statusTone', () => {
  it('falls back to the text colour and a clear tint without a token', () => {
    const theme = createTheme()
    expect(statusTone(theme, 'done')).toEqual({ fg: theme.palette.text.primary, bg: 'transparent' })
  })
})

describe('formatMinutes', () => {
  it('words a span in days, hours and minutes', () => {
    expect([0, 45, 200, 120, 3000, 1440].map(formatMinutes)).toEqual([
      '0m',
      '45m',
      '3h 20m',
      '2h',
      '2d 2h',
      '1d',
    ])
  })
})

describe('contribution grid', () => {
  it('lays the range out in weeks, counts by kind, and marks limit and future days', () => {
    const grid = buildGrid(
      { from: '2026-01-01', to: '2026-01-31' },
      [
        { date: '2026-01-02', count: 4, kinds: { pr_commit: 3, deployment: 1 } },
        { date: '2026-01-03', count: 1 },
        { date: '2026-01-20', count: 9 },
      ],
      localDay('2026-01-15'),
      [
        { date: '2026-01-05', note: 'limit' },
        { date: '2026-01-06', note: null },
      ],
    )
    expect(grid.total).toBe(5)
    expect(grid.activeDays).toBe(2)
    expect(grid.limitedDays).toBe(2)
    expect(grid.busiest?.date).toBe('2026-01-02')
    expect(grid.byKind.pr_commit).toBe(3)
    expect(grid.weeks[0]![0]).toBeNull()
    const cells = grid.weeks.flat().filter((c) => c !== null)
    expect(cells).toHaveLength(31)
    expect(cells.find((c) => c.date === '2026-01-20')).toMatchObject({ future: true, count: 0 })
    expect(cellTitle(cells.find((c) => c.date === '2026-01-05')!)).toMatch(
      /AI credit limit reached \(limit\)/,
    )
    expect(cellTitle(cells.find((c) => c.date === '2026-01-06')!)).toMatch(
      /AI credit limit reached$/,
    )
    expect(cellTitle(cells.find((c) => c.date === '2026-01-03')!)).toMatch(/^1 contribution on /)
    expect(grid.months.map((m) => m.label)).toEqual(['Jan'])
  })

  it('keeps the later month label when two share a column', () => {
    const grid = buildGrid({ from: '2026-03-30', to: '2026-04-30' }, [], localDay('2026-05-01'))
    expect(grid.months[0]).toEqual({ column: 0, label: 'Apr' })
  })

  it('levels by the busiest day and lists only the kinds with work', () => {
    expect([0, 1, 2, 4].map((n) => levelOf(n, 4))).toEqual([0, 1, 2, 4])
    expect(levelOf(3, 0)).toBe(0)
    expect(kindRows({ ...noKinds(), pr_merge: 2 })).toEqual([
      { kind: 'pr_merge', label: 'PRs merged', count: 2 },
    ])
  })

  it('reads an ISO time as the local day', () => {
    const d = localDay(new Date(2026, 5, 3, 22).toISOString())
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 5, 3])
  })
})

describe('estimate series', () => {
  it('measures spans, counting overlap once', () => {
    expect(
      coveredMinutes([
        { from: 0, to: 60_000 * 60 },
        { from: 60_000 * 30, to: 60_000 * 90 },
      ]),
    ).toBe(90)
    expect(workedIntervals({ startedAt: null, finishedAt: null }, 0)).toEqual([])
    expect(workedIntervals({ startedAt: at(8), finishedAt: null }, ms(10))).toEqual([
      { from: ms(8), to: ms(10) },
    ])
    expect(
      workedIntervals(
        { startedAt: at(8), finishedAt: at(12), workedSpans: [{ from: at(8), to: at(9) }] },
        0,
      ),
    ).toEqual([{ from: ms(8), to: ms(9) }])
  })

  it('credits steps by their estimates, or shares a stage estimate', () => {
    const steps = [
      buildEstimateChartStep({ estimateMinutes: 30 }),
      buildEstimateChartStep({ estimateMinutes: 90 }),
    ]
    expect(stepCredits(buildEstimateChartStage({ steps }), 12)).toEqual([30, 90])
    expect(
      stepCredits(
        buildEstimateChartStage({ steps, estimateSource: 'stage', estimateMinutes: 240 }),
        12,
      ),
    ).toEqual([60, 180])
    const unestimated = [
      buildEstimateChartStep({ estimateMinutes: null }),
      buildEstimateChartStep({ estimateMinutes: 10 }),
    ]
    expect(
      stepCredits(
        buildEstimateChartStage({
          steps: unestimated,
          estimateSource: 'stage',
          estimateMinutes: 100,
        }),
        12,
      ),
    ).toEqual([50, 50])
    expect(
      stageTotalEstimate(buildEstimateChartStage({ steps: [], estimateMinutes: null }), 12),
    ).toBe(12)
  })

  it('builds the cumulative lines, skips left-out stages, and is null with nothing started', () => {
    expect(buildEstimateSeries([], ms(10), 12)).toBeNull()
    const stage = buildEstimateChartStage({
      startedAt: at(8),
      finishedAt: at(12),
      steps: [
        buildEstimateChartStep({
          key: 'a',
          startedAt: at(8),
          finishedAt: at(10),
          estimateMinutes: 60,
        }),
        buildEstimateChartStep({
          key: 'b',
          startedAt: at(10),
          finishedAt: at(12),
          estimateMinutes: 60,
        }),
        buildEstimateChartStep({
          key: 'c',
          status: 'in_progress',
          startedAt: at(11),
          finishedAt: null,
          estimateMinutes: null,
        }),
      ],
    })
    const left = buildEstimateChartStage({ status: 'left_out' })
    const series = buildEstimateSeries([stage, left], ms(13), 12)!
    expect(series.stages).toHaveLength(1)
    expect(series.running).toBe(1)
    expect(series.defaulted).toBe(1)
    expect(series.points.map((p) => [p.estimated, p.actual])).toEqual([
      [0, 0],
      [60, 120],
      [120, 240],
    ])
    expect(series.end).toBe(ms(12))
    expect(headline(series)).toBe('Finished work took 4h against 2h estimated (+100%)')
  })
})

describe('estimate chart scale', () => {
  it('picks round ticks and a top that holds the value', () => {
    expect(niceScale(0)).toEqual({ max: 60, tick: 15 })
    expect(niceScale(50)).toEqual({ max: 60, tick: 15 })
    expect(niceScale(500)).toEqual({ max: 540, tick: 180 })
    expect(niceScale(1_000_000).tick % 43200).toBe(0)
  })

  it('words over and under the estimate', () => {
    expect(overUnder(0, 0)).toBe('on estimate')
    expect(overUnder(0, 5)).toBe('no estimate')
    expect(overUnder(100, 100)).toBe('on estimate')
    expect(overUnder(100, 133)).toBe('+33%')
    expect(overUnder(100, 90)).toBe('−10%')
  })

  it('groups close markers, alternates rows and labels them', () => {
    const marker = (atMs: number, kind: 'start' | 'finish', stage = '01') => ({
      at: atMs,
      kind,
      stage,
      title: 't',
    })
    const groups = groupMarkers(
      [
        marker(0, 'start'),
        marker(5, 'finish'),
        marker(40, 'start', '02'),
        marker(500, 'finish', '02'),
      ],
      (v) => v,
    )
    expect(groups.map((g) => [g.markers.length, g.row])).toEqual([
      [2, 0],
      [1, 1],
      [1, 0],
    ])
    expect(markerLabel(groups[0]!)).toBe('▶✓ 01')
    expect(markerLabel({ markers: [marker(0, 'start'), marker(1, 'start', '02')] })).toBe(
      '▶ 2 stages',
    )
    expect(
      markerLabel({
        markers: [marker(0, 'start'), marker(1, 'finish', '02'), marker(2, 'finish', '03')],
      }),
    ).toBe('▶ 1 · ✓ 2')
    expect(timeLabel(ms(8), 3_600_000)).toMatch(/\d/)
    expect(timeLabel(ms(8), 5 * 86_400_000)).toMatch(/Nov/)
  })
})

describe('work graph layout, figures and arrangement', () => {
  const entries = buildWorkGraphPriority.list(3)
  const layout = [['01'], ['02'], ['03']]

  it('places nodes in stage columns and drops transitive edges', () => {
    const nodes = [1, 2, 3].map((i) => ({
      key: `0${i}`,
      title: 't',
      status: i === 1 ? ('done' as const) : ('planned' as const),
      stage: i,
      dependsOn: [],
      ready: false,
    }))
    const placed = layoutGraph(
      {
        nodes,
        edges: [
          { from: '01', to: '02', transitive: false },
          { from: '01', to: '03', transitive: true },
        ],
        stages: layout.map((slices, i) => ({
          stage: i + 1,
          mode: 'serial',
          status: 'planned',
          slices,
        })),
      },
      { inset: 24, nodeHeight: 196, minWidth: 196 },
    )
    expect(placed.edges).toHaveLength(1)
    expect(placed.edges[0]!.satisfied).toBe(true)
    expect(placed.nodeWidth).toBe(196)
    expect(placed.stages[1]!.x).toBeGreaterThan(placed.stages[0]!.x)
  })

  it('words the figures and the tallies of a card', () => {
    const metrics = {
      percent: 50,
      estimateMinutes: null,
      remainingMinutes: null,
      elapsedMinutes: null,
      over: false,
      criteria: { done: 1, total: 2 },
      changes: null,
      tests: { passing: 3, failing: 1, total: 4 },
    }
    expect(metricFigures(metrics).map((f) => f.value)).toEqual(['50%', '—', '—', 'Not started'])
    expect(
      metricFigures({
        ...metrics,
        estimateMinutes: 120,
        remainingMinutes: 30,
        elapsedMinutes: 200,
        over: true,
      })[3],
    ).toEqual({
      label: 'Elapsed',
      value: '3h 20m',
      warn: true,
    })
    expect(metricTallies({ ...metrics, changes: { done: 1, total: 2 } })[1]).toEqual({
      label: 'Changes',
      done: 1,
      total: 2,
      failing: 0,
    })
    expect(metricTallies(metrics)).toEqual([
      { label: 'Criteria', done: 1, total: 2, failing: 0 },
      { label: 'Tests', done: 3, total: 4, failing: 1 },
    ])
  })

  it('keeps a node after what it builds on and before what builds on it', () => {
    expect(stageRange(entries, '02')).toEqual({ lo: 2, hi: 2 })
    expect(stageRange(entries, 'nope')).toBeUndefined()
    expect(stageRefusal(entries, '02', 1)).toMatch(/builds on 01/)
    expect(stageRefusal(entries, '02', 3)).toMatch(/03 builds on 02/)
    expect(stageRefusal(entries, '02', 2)).toBeNull()
    expect(moveToStage(layout, entries, '02', 3)).toBeNull()
    expect(moveToStage(layout, entries, '02', 2)).toBeNull()
    expect(moveToStage(layout, entries, '02', 9)).toBeNull()
    const many = [
      { ...entries[0]!, key: 'a', stage: 1, blockers: [], dependents: ['c'] },
      { ...entries[0]!, key: 'b', stage: 1, blockers: [], dependents: ['c'] },
      { ...entries[0]!, key: 'c', stage: 2, blockers: ['a', 'b'], dependents: [] },
    ]
    expect(stageRefusal(many, 'c', 1)).toMatch(
      /builds on a, b, so it can't be in a stage before or with them/,
    )
    expect(
      stageRefusal(
        many.map((e) => (e.key === 'a' ? { ...e, dependents: ['b', 'c'] } : e)),
        'a',
        3,
      ),
    ).toMatch(/b, c build on a/)
    expect(stageRefusal(entries, 'nope', 1)).toBeNull()
    expect(placeOf(layout, '03')).toEqual({ stage: 3, index: 0 })
    expect(placeOf(layout, 'x')).toBeUndefined()
  })

  it('drops a node on another to take its place, and inserts and deletes stages', () => {
    const free = [1, 2].map((i) => ({
      key: `k${i}`,
      title: 't',
      status: 'planned' as const,
      rank: i,
      stage: 1,
      blockers: [],
      dependents: [],
    }))
    expect(dropOn([['k1', 'k2']], free, 'k2', 'k1')).toEqual([['k2', 'k1']])
    expect(dropOn([['k1', 'k2']], free, 'k2', 'x')).toBeNull()
    expect(insertStage(layout, 2)).toEqual([['01'], [], ['02'], ['03']])
    expect(insertStage(layout, 99)).toEqual([['01'], ['02'], ['03'], []])
    expect(deleteStage([['01'], []], 2)).toEqual([['01']])
    expect(deleteStage(layout, 1)).toBeNull()
    expect(deleteStage(layout, 7)).toBeNull()
  })
})
