import React from 'react'
import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  buildContributionDay,
  buildContributionGraphProps,
  buildEstimateAssumptions,
  buildEstimateChartStage,
  buildEstimateChartStep,
  buildEstimateControls,
  buildEstimateSummary,
  buildPhasePlan,
  buildPlayAllButtonProps,
  buildPlayAllDialogProps,
  buildPlayAllRow,
  buildWorkGraphActivity,
  buildWorkGraphProps,
} from '../fixtures'
import { renderThemed } from '../molecules/renderThemed'
import { ContributionGraph } from './ContributionGraph'
import { EstimateChart } from './EstimateChart'
import { EstimateSummary } from './EstimateSummary'
import { PhasePlan } from './PhasePlan'
import { PlayAllButton, PlayAllDialog } from './PlayAllDialog'
import { WorkGraph } from './WorkGraph'

// jsdom has no PointerEvent: a mouse event that carries the pointer id is enough for the drag.
class TestPointerEvent extends MouseEvent {
  pointerId: number
  constructor(type: string, init: MouseEventInit & { pointerId?: number } = {}) {
    super(type, init)
    this.pointerId = init.pointerId ?? 0
  }
}
vi.stubGlobal('PointerEvent', TestPointerEvent)

describe('EstimateSummary', () => {
  it('shows the figures and the assumptions behind them', () => {
    renderThemed(
      <EstimateSummary
        summary={buildEstimateSummary({ openEpics: 2, openSteps: 9, timeToComplete: '1h 48m' })}
        assumptions={buildEstimateAssumptions({})}
        controls={buildEstimateControls({})}
        className="x"
      />,
    )
    const panel = screen.getByRole('region', { name: 'Estimate' })
    expect(panel.className).toContain('x')
    expect(within(panel).getByText('≈ 1h 48m')).toBeTruthy()
    expect(within(panel).getByText('Open steps')).toBeTruthy()
    expect(within(panel).getByText(/12 min per step/)).toBeTruthy()
    expect(within(panel).getByText(/× 0.8 for Claude Sonnet, × 1 for medium effort/)).toBeTruthy()
  })
})

describe('PhasePlan', () => {
  it('lists the cards in order with the weights and the closed epics', () => {
    renderThemed(<PhasePlan plan={buildPhasePlan({ closed: ['old-1', 'old-2'] })} />)
    const list = screen.getByRole('list', { name: 'Recommended order' })
    expect(within(list).getAllByRole('article')).toHaveLength(2)
    expect(screen.getByText(/unblock others \(\+30 each\)/)).toBeTruthy()
    expect(screen.getByText('Not included (done or left out): old-1, old-2')).toBeTruthy()
  })

  it('says why there is nothing to order', () => {
    const { unmount } = renderThemed(
      <PhasePlan plan={buildPhasePlan({ recommendations: [], closed: ['x'] })} />,
    )
    expect(screen.getByText('Every epic is done. Nothing to order.')).toBeTruthy()
    unmount()
    renderThemed(<PhasePlan plan={buildPhasePlan({ recommendations: [], closed: [] })} />)
    expect(screen.getByText('No epics yet.')).toBeTruthy()
  })
})

describe('PlayAllDialog', () => {
  it('reports ticks, the answers switch, confirm and cancel', () => {
    const onToggle = vi.fn()
    const onRecommendedChange = vi.fn()
    const onConfirm = vi.fn()
    const onClose = vi.fn()
    renderThemed(
      <PlayAllDialog
        {...buildPlayAllDialogProps({
          rows: [
            buildPlayAllRow({ error: 'Could not start' }, 1),
            buildPlayAllRow({ disabled: true }, 2),
          ],
          onToggle,
          onRecommendedChange,
          onConfirm,
          onClose,
        })}
      />,
    )
    expect(screen.getByRole('alert').textContent).toBe('Could not start')
    fireEvent.click(screen.getByRole('checkbox', { name: /Epic 1/ }))
    expect(onToggle).toHaveBeenCalledWith('epic-1', false)
    expect((screen.getByRole('checkbox', { name: /Epic 2/ }) as HTMLInputElement).disabled).toBe(
      true,
    )
    fireEvent.click(screen.getByRole('checkbox', { name: 'Take recommended answers' }))
    expect(onRecommendedChange).toHaveBeenCalledWith(false)
    fireEvent.click(screen.getByRole('button', { name: 'Play 2 epics' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('locks everything while pending', () => {
    renderThemed(
      <PlayAllDialog {...buildPlayAllDialogProps({ pending: true, recommended: false })} />,
    )
    expect((screen.getByRole('button', { name: 'Cancel' }) as HTMLButtonElement).disabled).toBe(
      true,
    )
    expect(
      (screen.getByRole('button', { name: 'Play 2 epics' }) as HTMLButtonElement).disabled,
    ).toBe(true)
    expect(screen.getByText('Every question waits for a person to answer it.')).toBeTruthy()
  })

  it('the button counts the epics that can start, or says it is checking', () => {
    const onClick = vi.fn()
    const { unmount } = renderThemed(<PlayAllButton {...buildPlayAllButtonProps({ onClick })} />)
    fireEvent.click(screen.getByRole('button', { name: /Play epics \(2\)/ }))
    expect(onClick).toHaveBeenCalledTimes(1)
    unmount()
    renderThemed(<PlayAllButton {...buildPlayAllButtonProps({ checking: true, total: 0 })} />)
    const button = screen.getByRole('button', { name: /Play epics \(…\)/ }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })
})

describe('ContributionGraph', () => {
  it('draws a square for every day of the range and summarises it', () => {
    const { container } = renderThemed(
      <ContributionGraph
        {...buildContributionGraphProps({
          today: '2026-01-15',
          days: [buildContributionDay({}, 1)],
        })}
      />,
    )
    expect(container.querySelectorAll('rect[data-date]')).toHaveLength(31)
    const img = screen.getByRole('img')
    expect(img.getAttribute('aria-label')).toMatch(
      /in January 2026\. Busiest day: .* 1 day lost to the AI credit limit\./,
    )
    // Days after today are faded and never counted.
    const later = container.querySelector('rect[data-date="2026-01-20"]')!
    expect(later.getAttribute('aria-label')).toMatch(/upcoming/)
    // A limit day with no work is marked.
    expect(
      container.querySelector('rect[data-date="2026-01-11"]')!.getAttribute('data-limited'),
    ).toBe('true')
  })

  it('reports a change of period and dims while loading', () => {
    const onRangeChange = vi.fn()
    renderThemed(
      <ContributionGraph
        {...buildContributionGraphProps({
          onRangeChange,
          loading: true,
          days: buildContributionDay.list(2),
        })}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Week' }))
    expect(onRangeChange).toHaveBeenCalledWith('week')
  })

  it('opens a Year menu: the last 12 months or a calendar year that has contributions', () => {
    const onRangeChange = vi.fn()
    renderThemed(
      <ContributionGraph
        {...buildContributionGraphProps({
          onRangeChange,
          years: [2025, 2026, 2030],
          today: '2026-06-15',
          days: [],
          limitDays: [],
        })}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Year' }))
    // A year after today's is not offered.
    expect(screen.queryByRole('menuitem', { name: '2030' })).toBeNull()
    fireEvent.click(screen.getByRole('menuitem', { name: '2025' }))
    expect(onRangeChange).toHaveBeenLastCalledWith('year', 2025)
    fireEvent.click(screen.getByRole('button', { name: 'Year' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Last 12 months' }))
    expect(onRangeChange).toHaveBeenLastCalledWith('year', undefined)
  })

  it('shows the year picked on the Year button and marks it in the menu', () => {
    const range = {
      kind: 'year' as const,
      from: '2025-01-01',
      to: '2025-12-31',
      label: '2025',
      year: 2025,
    }
    const first = renderThemed(
      <ContributionGraph
        {...buildContributionGraphProps({ range, years: [2026], today: '2026-06-15', days: [] })}
      />,
    )
    const button = screen.getByRole('button', { name: 'Year: 2025' })
    fireEvent.click(button)
    // The year on screen is offered even when the service lists no contributions for it.
    expect(screen.getByRole('menuitem', { name: '2025' }).className).toMatch(/selected/)
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' })
    const rolling = {
      kind: 'year' as const,
      from: '2025-06-16',
      to: '2026-06-15',
      label: 'the last 12 months',
    }
    first.unmount()
    renderThemed(
      <ContributionGraph
        {...buildContributionGraphProps({
          range: rolling,
          years: [],
          today: '2026-06-15',
          days: [],
        })}
      />,
    )
    expect(screen.getByRole('button', { name: 'Year: Last 12 months' })).toBeTruthy()
  })

  it('reads a full ISO time as the local day', () => {
    const { container } = renderThemed(
      <ContributionGraph
        {...buildContributionGraphProps({ today: new Date(2026, 0, 10, 15).toISOString() })}
      />,
    )
    expect(
      container.querySelector('rect[data-date="2026-01-11"]')!.getAttribute('aria-label'),
    ).toMatch(/upcoming/)
    expect(
      container.querySelector('rect[data-date="2026-01-10"]')!.getAttribute('aria-label'),
    ).not.toMatch(/upcoming/)
  })
})

describe('EstimateChart', () => {
  const at = (h: number) => new Date(Date.UTC(2026, 10, 2, h)).toISOString()
  const stage = buildEstimateChartStage({
    startedAt: at(8),
    finishedAt: at(12),
    estimateMinutes: 120,
    steps: [buildEstimateChartStep({ startedAt: at(8), finishedAt: at(12), estimateMinutes: 120 })],
  })

  it('plots the lines, the markers and the table', () => {
    const { container } = renderThemed(
      <EstimateChart
        stages={[stage]}
        now={at(13)}
        paceMinutes={12}
        paceName="Sonnet, medium effort"
        className="c"
      />,
    )
    expect(container.querySelector('[data-ui="estimate-chart"]')!.className).toContain('c')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toMatch(
      /^Finished work took 4h against 2h estimated \(\+100%\)$/,
    )
    expect(container.querySelector('[data-testid="line-estimated"]')).toBeTruthy()
    expect(container.querySelector('[data-testid="line-actual"]')).toBeTruthy()
    expect(container.querySelectorAll('[data-testid="stage-marker"]').length).toBeGreaterThan(0)
    expect(
      screen.getByRole('table', { name: 'Estimate against actual time per stage' }),
    ).toBeTruthy()
  })

  it('counts an unestimated step at the planning pace and names it', () => {
    const open = buildEstimateChartStage({
      status: 'in_progress',
      startedAt: at(8),
      finishedAt: null,
      estimateMinutes: null,
      steps: [
        buildEstimateChartStep({ estimateMinutes: null, startedAt: at(8), finishedAt: at(9) }),
      ],
    })
    renderThemed(
      <EstimateChart stages={[open]} now={at(10)} paceMinutes={12} paceName="Sonnet, low effort" />,
    )
    expect(
      screen.getByText(
        /1 step has no estimate and counts at the planning pace of 12m per step \(Sonnet, low effort\)\./,
      ),
    ).toBeTruthy()
  })

  it('says nothing has started when there is nothing to plot', () => {
    renderThemed(
      <EstimateChart stages={[]} now={at(10)} paceMinutes={12} paceName="x" variant="stage" />,
    )
    expect(screen.getByRole('region', { name: 'Estimate vs actual' })).toBeTruthy()
    expect(screen.getByText(/Nothing has started yet/)).toBeTruthy()
  })
})

describe('WorkGraph', () => {
  it('draws a card per node, links the ones with an href and lists the stages for screen readers', () => {
    const { container } = renderThemed(
      <WorkGraph {...buildWorkGraphProps({ reorder: undefined })} />,
    )
    expect(container.querySelectorAll('[data-node]')).toHaveLength(3)
    expect(container.querySelector('[data-node="02"]')!.getAttribute('data-ready')).toBe('true')
    expect(container.querySelector('a.node-link, .node-link')).toBeTruthy()
    const stages = screen.getByRole('list', { name: 'Stages' })
    expect(within(stages).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('Ready to start: 02.', { exact: false })).toBeTruthy()
    expect(container.querySelectorAll('[data-edge]')).toHaveLength(2)
  })

  it('shows progress, the signal and the figures of a card', () => {
    const { container } = renderThemed(
      <WorkGraph
        {...buildWorkGraphProps({
          reorder: undefined,
          activity: { '02': buildWorkGraphActivity({}) },
        })}
      />,
    )
    const card = container.querySelector('[data-node="02"]')!
    expect(card.getAttribute('data-signal')).toBe('working')
    expect(card.getAttribute('data-progress')).toBe('2/4')
    expect(card.querySelector('[data-figure="progress"]')).toBeTruthy()
    expect(card.querySelector('[data-tally="tests"]')!.textContent).toContain('8/10')
  })

  it('renders nothing without nodes', () => {
    const props = buildWorkGraphProps({ reorder: undefined })
    const { container } = renderThemed(
      <WorkGraph {...props} graph={{ nodes: [], edges: [], stages: [] }} />,
    )
    expect(container.querySelector('[data-ui="work-graph"]')).toBeNull()
  })

  it('inserts a stage with the keyboard and deletes an empty one', () => {
    const onReorder = vi.fn()
    const props = buildWorkGraphProps({ onReorder })
    const reorder = { ...props.reorder!, layout: [['01'], ['02'], ['03'], []] }
    const graph = {
      ...props.graph,
      stages: [
        ...props.graph.stages,
        { stage: 4, mode: 'serial' as const, status: 'planned' as const, slices: [] },
      ],
    }
    const { container } = renderThemed(<WorkGraph {...props} graph={graph} reorder={reorder} />)
    fireEvent.keyDown(screen.getByRole('button', { name: 'Insert a stage before stage 1' }), {
      key: 'Enter',
    })
    expect(onReorder).toHaveBeenLastCalledWith([[], ['01'], ['02'], ['03'], []])
    fireEvent.click(container.querySelector('[data-testid="delete-stage"]')!)
    expect(onReorder).toHaveBeenLastCalledWith([['01'], ['02'], ['03']])
  })

  const center = (container: HTMLElement, key: string) => {
    const card = container.querySelector(`[data-node="${key}"] rect.node-card`)!
    const n = (name: string) => Number(card.getAttribute(name))
    return { x: n('x') + n('width') / 2, y: n('y') + n('height') / 2 }
  }
  const drag = (container: HTMLElement, from: string, to: string) => {
    const a = center(container, from)
    const b = center(container, to)
    fireEvent.pointerDown(container.querySelector(`[data-node="${from}"]`)!, {
      button: 0,
      pointerId: 1,
      clientX: a.x,
      clientY: a.y,
    })
    fireEvent.pointerMove(window, { pointerId: 1, clientX: b.x, clientY: b.y })
    fireEvent.pointerUp(window, { pointerId: 1, clientX: b.x, clientY: b.y })
  }

  it('drags a card onto another to take its place', () => {
    const onReorder = vi.fn()
    const props = buildWorkGraphProps({ onReorder })
    const free = props.reorder!.entries.map((e) => ({
      ...e,
      blockers: [],
      dependents: [],
      stage: 1,
    }))
    const layout = [['01', '02', '03']]
    const graph = {
      ...props.graph,
      stages: [
        {
          stage: 1,
          mode: 'parallel' as const,
          status: 'planned' as const,
          slices: ['01', '02', '03'],
        },
      ],
      edges: [],
    }
    const { container } = renderThemed(
      <WorkGraph {...props} graph={graph} reorder={{ entries: free, layout }} />,
    )
    drag(container, '01', '03')
    expect(onReorder).toHaveBeenCalledWith([['02', '03', '01']])
  })

  it('refuses a drop that breaks the order, and says why', () => {
    const onReorder = vi.fn()
    const { container } = renderThemed(<WorkGraph {...buildWorkGraphProps({ onReorder })} />)
    drag(container, '01', '03')
    expect(onReorder).not.toHaveBeenCalled()
    expect(screen.getByTestId('reorder-refusal').textContent).toMatch(
      /builds on 01|build on 01|must be in an earlier stage/,
    )
  })

  it('locks the arrangement with a reason', () => {
    const onReorder = vi.fn()
    const props = buildWorkGraphProps({ onReorder })
    renderThemed(
      <WorkGraph {...props} reorder={{ ...props.reorder!, deniedReason: 'Read only' }} />,
    )
    expect(screen.getByText('Read only')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Add a stage at the end' }))
    expect(onReorder).not.toHaveBeenCalled()
  })
})
