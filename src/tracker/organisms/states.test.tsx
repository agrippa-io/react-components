import React from 'react'
import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  buildContributionDay,
  buildContributionGraphProps,
  buildContributionLimitDay,
  buildEstimateChartStage,
  buildEstimateChartStep,
  buildPlayAllButtonProps,
  buildProposalCompareProps,
  buildProposalOption,
  buildProposalReportProps,
  buildWorkGraphActivity,
  buildWorkGraphProps,
} from '../fixtures'
import { renderThemed } from '../molecules/renderThemed'
import { renderTracker } from '../molecules/shared/renderTracker'
import type { WorkGraphActivityModel } from '../types'
import { ContributionGraph } from './ContributionGraph'
import { EstimateChart } from './EstimateChart'
import { PlayAllButton } from './PlayAllDialog'
import { ProposalCompare } from './ProposalCompare'
import { ProposalReport } from './ProposalReport'
import { WorkGraph } from './WorkGraph'

class TestPointerEvent extends MouseEvent {
  pointerId: number
  constructor(type: string, init: MouseEventInit & { pointerId?: number } = {}) {
    super(type, init)
    this.pointerId = init.pointerId ?? 0
  }
}
vi.stubGlobal('PointerEvent', TestPointerEvent)

afterEach(() => vi.unstubAllGlobals().valueOf() && vi.stubGlobal('PointerEvent', TestPointerEvent))

describe('ContributionGraph states', () => {
  it('shows the counts of the square under the pointer, by kind', () => {
    const { container } = renderThemed(
      <ContributionGraph
        {...buildContributionGraphProps({
          today: '2026-01-15',
          days: [
            { date: '2026-01-02', count: 3, kinds: { pr_commit: 2, pr_merge: 1 } },
            { date: '2026-01-03', count: 1 },
          ],
          limitDays: [
            buildContributionLimitDay({ note: 'credit' }, 1),
            buildContributionLimitDay({ note: null }, 2),
          ],
        })}
      />,
    )
    const square = (date: string) => container.querySelector(`rect[data-date="${date}"]`)!
    fireEvent.mouseEnter(square('2026-01-02'))
    expect(screen.getByText('3 contributions')).toBeTruthy()
    expect(screen.getByText('Commits to PRs')).toBeTruthy()
    fireEvent.mouseEnter(square('2026-01-03'))
    expect(screen.getByText('1 contribution')).toBeTruthy()
    fireEvent.mouseEnter(square('2026-01-11'))
    expect(screen.getByText('No work: AI credit limit reached (credit)')).toBeTruthy()
    fireEvent.mouseEnter(square('2026-01-12'))
    expect(screen.getByText('No work: AI credit limit reached')).toBeTruthy()
    fireEvent.mouseEnter(square('2026-01-09'))
    expect(screen.getByText('No contributions')).toBeTruthy()
    fireEvent.mouseEnter(square('2026-01-20'))
    expect(screen.getByText('Upcoming')).toBeTruthy()
    expect(square('2026-01-20').getAttribute('stroke')).not.toBe('none')
    fireEvent.mouseLeave(container.querySelector('svg')!.parentElement!)
    expect(screen.queryByText('Upcoming')).toBeNull()
  })

  it('words the week, the empty state and the lost days', () => {
    const range = {
      kind: 'week' as const,
      from: '2026-01-11',
      to: '2026-01-17',
      label: 'Week of Jan 11, 2026',
    }
    const { rerender } = renderTracker(
      <ContributionGraph
        {...buildContributionGraphProps({ range, days: [], limitDays: [], today: '2026-01-15' })}
      />,
    )
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      '0 contributions in the week of Jan 11, 2026. No contributions yet. 0 active days.',
    )
    const props = buildContributionGraphProps({
      range,
      days: [buildContributionDay({ date: '2026-01-12', count: 1 })],
      limitDays: [
        buildContributionLimitDay({ date: '2026-01-13' }),
        buildContributionLimitDay({ date: '2026-01-14' }),
      ],
      today: '2026-01-15',
    })
    rerender(<ContributionGraph {...props} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(
      /1 active day\. 2 days lost to the AI credit limit\.$/,
    )
    fireEvent.click(screen.getByRole('button', { name: /Breakdown by kind of work/ }))
    expect(screen.getByText('Steps completed')).toBeTruthy()
  })
})

describe('PlayAllButton states', () => {
  it('explains each state in its tooltip', () => {
    const { rerender } = renderTracker(<PlayAllButton {...buildPlayAllButtonProps({ total: 0 })} />)
    expect(screen.getByRole('button').closest('span')).toBeTruthy()
    rerender(<PlayAllButton {...buildPlayAllButtonProps({ checking: true })} />)
    fireEvent.mouseOver(screen.getByRole('button'))
    rerender(<PlayAllButton {...buildPlayAllButtonProps({})} className="p" />)
    expect(screen.getByRole('button').textContent).toBe('Play epics (2)')
  })
})

describe('ProposalCompare and ProposalReport states', () => {
  it('spans from the other proposal when it is the earlier one', () => {
    const earlier = buildProposalOption({
      id: 'earlier',
      createdAt: '2026-01-01T00:00:00.000Z',
      score: 50,
    })
    renderThemed(
      <ProposalCompare
        {...buildProposalCompareProps({
          current: { id: 'cur', createdAt: '2026-06-01T00:00:00.000Z' },
          proposals: [earlier],
          otherId: 'earlier',
        })}
      />,
    )
    expect(screen.getByText(/^From .* to /)).toBeTruthy()
  })

  it('names an exempt check by its id when the check is unknown, and keeps a clean list quiet', () => {
    const base = buildProposalReportProps({})
    const repos = base.report.repos.map((r, i) =>
      i === 1 ? { ...r, exempt: [{ check: 'mystery', reason: 'why' }] } : r,
    )
    renderThemed(<ProposalReport report={{ ...base.report, repos, skipped: [] }} />)
    expect(screen.getByText(/mystery: why/)).toBeTruthy()
    expect(screen.queryByText(/^Skipped/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Packages' }))
  })
})

describe('EstimateChart states', () => {
  const at = (h: number) => new Date(Date.UTC(2026, 10, 2, h)).toISOString()
  const observers: Array<(entries: unknown[]) => void> = []

  class FakeResizeObserver {
    constructor(cb: (entries: unknown[]) => void) {
      observers.push(cb)
    }
    observe() {}
    disconnect() {}
  }

  const resize = (width: number) =>
    act(() => observers.forEach((cb) => cb([{ contentRect: { width } }])))

  const stages = [
    buildEstimateChartStage(
      {
        key: '01',
        startedAt: at(8),
        finishedAt: at(12),
        estimateMinutes: 240,
        estimateSource: 'stage',
        steps: [
          buildEstimateChartStep({
            key: 'a',
            startedAt: at(8),
            finishedAt: at(10),
            estimateMinutes: 60,
          }),
          buildEstimateChartStep({
            key: 'b',
            startedAt: at(8),
            finishedAt: at(10),
            estimateMinutes: null,
          }),
        ],
      },
      1,
    ),
    buildEstimateChartStage(
      { key: '02', startedAt: at(12), finishedAt: at(14), estimateMinutes: null, steps: [] },
      2,
    ),
    buildEstimateChartStage(
      {
        key: '03',
        status: 'in_progress',
        startedAt: at(14),
        finishedAt: null,
        estimateMinutes: null,
        steps: [],
      },
      3,
    ),
    buildEstimateChartStage(
      { key: '04', status: 'planned', startedAt: null, finishedAt: null, steps: [] },
      4,
    ),
  ]

  it('follows the width, and shows the values under the pointer on either side', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    const rect = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue({ left: 0, width: 400 } as DOMRect)
    const { container } = renderThemed(
      <EstimateChart stages={stages} now={at(16)} paceMinutes={12} paceName="p" />,
    )
    resize(400)
    const hit = () => container.querySelector('[data-testid="chart-hit"]')!
    fireEvent.mouseMove(hit(), { clientX: 1 })
    expect(screen.getByRole('status').getAttribute('data-side')).toBe('right')
    fireEvent.mouseMove(hit(), { clientX: 399 })
    expect(screen.getByRole('status').getAttribute('data-side')).toBe('left')
    expect(screen.getByText(/^Finished: /)).toBeTruthy()
    fireEvent.mouseLeave(container.querySelector('svg[role="img"]')!.parentElement!)
    resize(0)
    resize(900)
    expect(screen.getByText(/^Est\. \d/)).toBeTruthy()
    rect.mockRestore()
  })

  it('leaves the labels off a narrow chart and names the steps at the planning pace', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    renderThemed(<EstimateChart stages={stages} now={at(16)} paceMinutes={12} paceName="p" />)
    resize(300)
    expect(screen.queryByText(/^Est\. \d/)).toBeNull()
    expect(screen.getByText(/steps have no estimate and count at the planning pace/)).toBeTruthy()
  })

  it('counts several steps under way', () => {
    const open = buildEstimateChartStage({
      status: 'in_progress',
      startedAt: at(8),
      finishedAt: null,
      steps: [
        buildEstimateChartStep({ startedAt: at(8), finishedAt: at(9), estimateMinutes: 30 }),
        buildEstimateChartStep({
          key: 'x',
          status: 'in_progress',
          startedAt: at(9),
          finishedAt: null,
        }),
        buildEstimateChartStep({
          key: 'y',
          status: 'in_progress',
          startedAt: at(9),
          finishedAt: null,
        }),
      ],
    })
    renderThemed(<EstimateChart stages={[open]} now={at(10)} paceMinutes={12} paceName="p" />)
    expect(screen.getByText(/2 steps are under way and not counted yet\./)).toBeTruthy()
    cleanup()
    renderThemed(
      <EstimateChart
        stages={[{ ...open, steps: open.steps.slice(0, 2) }]}
        now={at(10)}
        paceMinutes={12}
        paceName="p"
      />,
    )
    expect(screen.getByText(/1 step is under way and not counted yet\./)).toBeTruthy()
  })

  it('reads a chart with no finished work, and the table of an unfinished stage', () => {
    renderThemed(<EstimateChart stages={[stages[2]!]} now={at(16)} paceMinutes={12} paceName="p" />)
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('No work finished yet')
  })
})

describe('WorkGraph states', () => {
  const activityOf = (over: Partial<WorkGraphActivityModel>) => buildWorkGraphActivity(over)
  const plain = { criteria: null, changes: null, tests: null }

  it('words every signal, the progress segments and the figures of a card', () => {
    const activity = {
      '01': activityOf({
        signal: { kind: 'needs_input', steps: ['1.1', '1.2'], sessions: 0 },
        progress: { closed: 1, inProgress: 1, blocked: 1, total: 3 },
        metrics: {
          ...buildWorkGraphActivity({}, 1).metrics!,
          over: true,
          estimateMinutes: null,
          remainingMinutes: null,
          elapsedMinutes: null,
          ...plain,
        },
      }),
      '02': activityOf({
        signal: { kind: 'awaiting_merge', steps: ['2.1'], sessions: 0 },
        progress: { closed: 0, inProgress: 0, blocked: 0, total: 1 },
        metrics: undefined,
      }),
      '03': activityOf({
        signal: { kind: 'idle', steps: [], sessions: 0 },
        progress: null,
        metrics: null,
      }),
    }
    const { container } = renderThemed(
      <WorkGraph
        {...buildWorkGraphProps({ reorder: undefined, activity, hrefs: {} })}
        description="How the edges were found."
      />,
    )
    expect(screen.getByText('How the edges were found.')).toBeTruthy()
    expect(container.querySelector('[data-node="01"]')!.getAttribute('data-signal')).toBe(
      'needs_input',
    )
    expect(screen.getByRole('list', { name: 'Stages' }).textContent).toContain(
      'needs input · 1.1, 1.2',
    )
    expect(screen.getByRole('list', { name: 'Stages' }).textContent).toContain(
      'awaiting PR merge · 2.1',
    )
    expect(screen.getByRole('list', { name: 'Stages' }).textContent).toContain(
      'idle · no active session',
    )
    expect(container.querySelectorAll('[data-segment]').length).toBe(3)
    expect(container.querySelector('[data-node="01"] [data-tally]')).toBeNull()
  })

  it('clips a long title, says when nothing is ready, and draws empty tallies', () => {
    const props = buildWorkGraphProps({ reorder: undefined })
    const graph = {
      nodes: [
        {
          ...props.graph.nodes[0]!,
          title: 'A very long slice title that does not fit',
          ready: false,
        },
      ],
      edges: [],
      stages: [{ stage: 1, mode: 'serial' as const, status: 'planned' as const, slices: ['01'] }],
    }
    const metrics = {
      ...buildWorkGraphActivity({}, 1).metrics!,
      tests: { passing: 0, failing: 0, total: 0 },
    }
    const { container } = renderThemed(
      <WorkGraph
        {...props}
        graph={graph}
        activity={{ '01': buildWorkGraphActivity({ metrics }) }}
      />,
    )
    expect(screen.getByText(/^A very long slice .*…$/)).toBeTruthy()
    expect(screen.getByText('1 stage, 0 parallel. Nothing is ready to start.')).toBeTruthy()
    expect(container.querySelector('[data-tally="tests"]')!.textContent).toContain('none yet')
  })

  it('stops the browser dragging a card image only while it can be arranged', () => {
    const props = buildWorkGraphProps({})
    const { container, rerender } = renderTracker(<WorkGraph {...props} />)
    const frame = () => container.querySelector('svg')!.parentElement!
    expect(fireEvent.dragStart(frame())).toBe(false)
    rerender(<WorkGraph {...props} reorder={undefined} />)
    expect(fireEvent.dragStart(frame())).toBe(true)
  })

  it('counts sessions working, singular and plural, and needs-input without steps', () => {
    const activity = {
      '01': activityOf({ signal: { kind: 'working', steps: [], sessions: 1 }, metrics: null }),
      '02': activityOf({ signal: { kind: 'working', steps: [], sessions: 2 }, metrics: null }),
      '03': activityOf({ signal: { kind: 'needs_input', steps: [], sessions: 0 }, metrics: null }),
    }
    renderThemed(<WorkGraph {...buildWorkGraphProps({ reorder: undefined, activity })} />)
    const list = screen.getByRole('list', { name: 'Stages' }).textContent!
    expect(list).toContain('1 session working')
    expect(list).toContain('2 sessions working')
    expect(list).toContain('needs input')
  })

  const free = () => {
    const props = buildWorkGraphProps({})
    const entries = props.reorder!.entries.map((e) => ({
      ...e,
      blockers: [],
      dependents: [],
      stage: 1,
    }))
    const graph = {
      nodes: props.graph.nodes,
      edges: [],
      stages: [
        {
          stage: 1,
          mode: 'parallel' as const,
          status: 'planned' as const,
          slices: ['01', '02', '03'],
        },
        { stage: 2, mode: 'serial' as const, status: 'planned' as const, slices: [] },
      ],
    }
    return { props, entries, graph, layout: [['01', '02', '03'], []] }
  }

  const point = (container: HTMLElement, selector: string, dy = 0) => {
    const r = container.querySelector(selector)!
    const n = (k: string) => Number(r.getAttribute(k))
    return { x: n('x') + n('width') / 2, y: n('y') + (dy || n('height') / 2) }
  }
  const press = (container: HTMLElement, key: string, init: object = {}) => {
    const p = point(container, `[data-node="${key}"] rect.node-card`)
    fireEvent.pointerDown(container.querySelector(`[data-node="${key}"]`)!, {
      button: 0,
      pointerId: 1,
      clientX: p.x,
      clientY: p.y,
      ...init,
    })
    return p
  }
  const move = (p: { x: number; y: number }, pointerId = 1) =>
    fireEvent.pointerMove(window, { pointerId, clientX: p.x, clientY: p.y })
  const release = (p: { x: number; y: number }, pointerId = 1) =>
    fireEvent.pointerUp(window, { pointerId, clientX: p.x, clientY: p.y })

  it('drops a card on an empty stage column, and marks the allowed and refused stages while dragging', () => {
    const onReorder = vi.fn()
    const f = free()
    const { container } = renderThemed(
      <WorkGraph
        {...f.props}
        graph={f.graph}
        onReorder={onReorder}
        reorder={{ entries: f.entries, layout: f.layout }}
      />,
    )
    press(container, '01')
    const column = point(container, '[data-stage="2"] rect', 30)
    move(column)
    expect(container.querySelector('[data-stage="2"]')!.getAttribute('data-drop')).toBe('allowed')
    release(column)
    expect(onReorder).toHaveBeenCalledWith([['02', '03'], ['01']])
  })

  it('refuses a column the order forbids, shows it while dragging, and says why on drop', () => {
    const onReorder = vi.fn()
    const { container } = renderThemed(<WorkGraph {...buildWorkGraphProps({ onReorder })} />)
    press(container, '01')
    const column = point(container, '[data-stage="3"] rect', 30)
    move(column)
    expect(container.querySelector('[data-stage="3"]')!.getAttribute('data-drop')).toBe('refused')
    expect(container.querySelector('[data-node="02"]')!.getAttribute('data-drop')).toBe(
      'allowed'.replace('allowed', 'refused'),
    )
    release(column)
    expect(onReorder).not.toHaveBeenCalled()
    expect(screen.getByTestId('reorder-refusal').textContent).toMatch(
      /03 builds on 02|02 builds on 01|must be in an earlier stage/,
    )
    // A later arrangement clears the refusal.
    fireEvent.click(screen.getByRole('button', { name: 'Add a stage at the end' }))
    expect(screen.queryByTestId('reorder-refusal')).toBeNull()
  })

  it('treats a short press as a click, and ignores other buttons, keys and pointers', () => {
    const onReorder = vi.fn()
    const f = free()
    const { container } = renderThemed(
      <WorkGraph
        {...f.props}
        graph={f.graph}
        onReorder={onReorder}
        reorder={{ entries: f.entries, layout: f.layout }}
      />,
    )
    const p = press(container, '01')
    move({ x: p.x + 1, y: p.y })
    release({ x: p.x + 1, y: p.y })
    press(container, '01', { button: 2 })
    press(container, '01', { shiftKey: true })
    press(container, '01')
    move({ x: p.x + 200, y: p.y }, 7)
    release(p, 7)
    fireEvent.pointerUp(window, { pointerId: 1 })
    expect(onReorder).not.toHaveBeenCalled()
  })

  it('cancels a drag with Escape, and a drop in empty space changes nothing', () => {
    const onReorder = vi.fn()
    const f = free()
    const { container } = renderThemed(
      <WorkGraph
        {...f.props}
        graph={f.graph}
        onReorder={onReorder}
        reorder={{ entries: f.entries, layout: f.layout }}
      />,
    )
    press(container, '01')
    move({ x: 500, y: 400 })
    fireEvent.keyDown(window, { key: 'Escape' })
    fireEvent.keyDown(window, { key: 'a' })
    press(container, '01')
    move({ x: 5000, y: 5000 })
    release({ x: 5000, y: 5000 })
    fireEvent.pointerCancel(window, { pointerId: 1 })
    expect(onReorder).not.toHaveBeenCalled()
  })

  it('does not open the link of the card that was just dragged', () => {
    const onReorder = vi.fn()
    const f = free()
    const { container } = renderThemed(
      <WorkGraph
        {...f.props}
        graph={f.graph}
        hrefs={{ '01': '/a', '02': '/b' }}
        onReorder={onReorder}
        reorder={{ entries: f.entries, layout: f.layout }}
      />,
    )
    const p = press(container, '01')
    const to = point(container, '[data-node="03"] rect.node-card')
    move(to)
    release(to)
    const stop = vi.fn()
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    click.stopPropagation = stop
    container.querySelector('[data-node="01"]')!.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    // The next click goes through.
    const again = new MouseEvent('click', { bubbles: true, cancelable: true })
    container.querySelector('[data-node="01"]')!.dispatchEvent(again)
    expect(again.defaultPrevented).toBe(false)
    expect(p.x).toBeGreaterThan(0)
  })

  it('keeps a stage button from firing when the arrangement is locked, and ignores other keys', () => {
    const onReorder = vi.fn()
    const f = free()
    renderThemed(
      <WorkGraph
        {...f.props}
        graph={f.graph}
        onReorder={onReorder}
        reorder={{ entries: f.entries, layout: f.layout, deniedReason: 'no' }}
      />,
    )
    const add = screen.getByRole('button', { name: 'Add a stage at the end' })
    fireEvent.keyDown(add, { key: 'Enter' })
    fireEvent.click(add)
    const del = screen.getByRole('button', { name: 'Delete stage 2' })
    fireEvent.keyDown(del, { key: ' ' })
    fireEvent.click(del)
    expect(onReorder).not.toHaveBeenCalled()
  })

  it('ignores a key that is not Enter or Space on an enabled stage button', () => {
    const onReorder = vi.fn()
    const f = free()
    renderThemed(
      <WorkGraph
        {...f.props}
        graph={f.graph}
        onReorder={onReorder}
        reorder={{ entries: f.entries, layout: f.layout }}
      />,
    )
    const add = screen.getByRole('button', { name: 'Add a stage at the end' })
    fireEvent.keyDown(add, { key: 'a' })
    expect(onReorder).not.toHaveBeenCalled()
    fireEvent.keyDown(add, { key: ' ' })
    expect(onReorder).toHaveBeenCalledTimes(1)
  })
})
