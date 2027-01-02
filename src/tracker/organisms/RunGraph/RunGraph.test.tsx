import React from 'react'
import { act, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  buildRunGraphEpic,
  buildRunGraphJob,
  buildRunGraphProps,
  buildRunGraphSlice,
} from '../../fixtures'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { RunGraph } from './RunGraph'

describe('RunGraph', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('draws the edges between drawn cards, dashed to a ghost, and re-measures on resize', () => {
    const observe = vi.fn()
    const disconnect = vi.fn()
    let resize = () => {}
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          resize = cb
        }
        observe = observe
        disconnect = disconnect
      },
    )
    const card = (sliceKey: string, queued: boolean) =>
      buildRunGraphSlice({ sliceKey, queued, steps: [], stageJob: null, after: [] }, 1)
    const graph = buildRunGraphEpic({
      columns: [
        { stage: 1, mode: 'serial', slices: [card('A', true)] },
        { stage: 2, mode: 'parallel', slices: [card('B', true), card('C', false)] },
      ],
      edges: [
        { from: 'A', to: 'B' },
        { from: 'A', to: 'C' },
        { from: 'A', to: 'Z' },
      ],
    })
    const { unmount } = renderTracker(<RunGraph graphs={[graph]} runId="r-1" />)
    expect(
      document.querySelector('[data-edge="A->B"]')?.getAttribute('stroke-dasharray'),
    ).toBeNull()
    expect(document.querySelector('[data-edge="A->C"]')?.getAttribute('stroke-dasharray')).toBe(
      '5 4',
    )
    expect(document.querySelector('[data-edge="A->Z"]')).toBeNull()
    expect(observe).toHaveBeenCalledTimes(4)
    act(() => resize())
    unmount()
    expect(disconnect).toHaveBeenCalled()
  })

  it('draws stage columns with slice cards, a ghost and links to the jobs', () => {
    const { container } = renderTracker(
      <RunGraph {...buildRunGraphProps()} selectedJobId="job-0001" className="x" />,
    )
    expect(screen.getByRole('region', { name: 'Jobs for design-system-tracker-1' })).toBeTruthy()
    expect(screen.getByRole('listitem', { name: 'Stage 1' })).toBeTruthy()
    expect(screen.getByRole('article', { name: 'Slice 02 (not queued yet)' })).toBeTruthy()
    expect(screen.getByText('no jobs yet: starts once the run reaches it')).toBeTruthy()
    expect(screen.getByText('after 01')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open stage 01' }).getAttribute('href')).toBe(
      '/stages/design-system-tracker-1:01',
    )
    const step = screen.getAllByRole('link', { name: 'Open step 3.1' })[0]
    expect(step.getAttribute('href')).toBe('/runs/run-0001-abcdef12?job=job-0001')
    expect(step.closest('li')?.getAttribute('aria-current')).toBe('true')
    expect(container.querySelector('svg[data-edges="1"]')).not.toBeNull()
  })

  it('shows a stage shell, its retries and failures, and columns outside the work graph', () => {
    const failed = buildRunGraphJob(
      { state: 'failed', error: 'tsc failed', attempts: 3, itemKey: null },
      20,
    )
    const done = buildRunGraphJob({ state: 'finished', lastLogLine: null, itemKey: '3.9' }, 21)
    const slice = buildRunGraphSlice(
      { state: 'failed', stageJob: failed, steps: [done], title: null, after: [] },
      1,
    )
    const noShell = buildRunGraphSlice({ stageJob: null, steps: [] }, 2)
    const epic = buildRunGraphEpic({
      columns: [{ stage: null, mode: null, slices: [slice, noShell] }],
      edges: [],
    })
    const { container } = renderTracker(
      <RunGraph
        graphs={[epic, { epicKey: 'other', columns: [], edges: [] }]}
        runId="r"
        selectedJobId={failed.id}
      />,
    )
    expect(screen.getByRole('listitem', { name: 'Not in the work graph' })).toBeTruthy()
    const shell = screen.getByRole('link', { name: 'Open the stage shell of 01' })
    expect(shell.textContent).toBe('stage shell · attempt 3 · tsc failed')
    expect(screen.getByText('no stage shell yet')).toBeTruthy()
    expect(screen.getByText('No jobs for this epic yet.')).toBeTruthy()
    expect(within(screen.getByRole('article', { name: 'Slice 01' })).getByText('3.9')).toBeTruthy()
    expect(container.querySelector('svg')).toBeNull()
  })

  it('shows an error as the last word of a failed step and attempts after a retry', () => {
    const step = buildRunGraphJob({ state: 'failed', error: 'boom', attempts: 2 }, 30)
    const epic = buildRunGraphEpic({
      columns: [{ stage: 1, mode: 'serial', slices: [buildRunGraphSlice({ steps: [step] }, 1)] }],
      edges: [],
    })
    renderTracker(<RunGraph graphs={[epic]} runId="r" />)
    expect(screen.getByText('boom')).toBeTruthy()
    expect(screen.getByText('attempt 2')).toBeTruthy()
  })
})
