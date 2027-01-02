import React from 'react'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { buildCiQueuePanelModel, buildCiQueuePanelProps, buildCiQueueRow } from '../../fixtures'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { CiQueuePanel } from './CiQueuePanel'

const tests = { passed: 5, failed: 0, skipped: 0, done: 5, total: null }

describe('CiQueuePanel', () => {
  it('shows the host, the summary, the running and the waiting runs', () => {
    renderTracker(<CiQueuePanel {...buildCiQueuePanelProps()} className="x" />)
    const panel = screen.getByRole('region', { name: 'ci-local queue on dev-laptop' })
    expect(within(panel).getByText('1 running')).toBeTruthy()
    expect(within(panel).getByText('1 waiting')).toBeTruthy()
    expect(within(panel).getByText('3 at a time')).toBeTruthy()
    expect(within(panel).getByTestId('ci-queue-clears').textContent).toBe('Clears in about 6m')
    expect(within(panel).getByTestId('ci-queue-tests-total')).toBeTruthy()
    expect(within(panel).getAllByTestId('ci-queue-row')).toHaveLength(2)
    const step = within(panel).getByRole('link', { name: 'design-system-tracker-1 › 3.1' })
    expect(step.getAttribute('href')).toBe('/steps/design-system-tracker-1:3.1')
    expect(
      within(panel).getByRole('img', {
        name: /123 of 200 tests run, 120 passed, 1 failed, 2 skipped/,
      }),
    ).toBeTruthy()
    expect(within(panel).getByText('2 skipped')).toBeTruthy()
    expect(within(panel).getByRole('progressbar', { name: 'Run 60% through' })).toBeTruthy()
    expect(within(panel).getByRole('progressbar', { name: 'Wait 10% through' })).toBeTruthy()
  })

  it('says nothing is queued on an empty queue, with no limit, no summary line and a stale runner', () => {
    const queue = buildCiQueuePanelModel({
      rows: [],
      parallel: 0,
      stale: true,
      reportedAt: '2026-01-15T12:00:00Z',
      summary: { running: 0, waiting: 0, clearsLabel: null, tests: null },
    })
    renderTracker(<CiQueuePanel queue={queue} />)
    expect(screen.getByText('no limit')).toBeTruthy()
    expect(screen.getByText(/has not reported since/)).toBeTruthy()
    expect(screen.getByText(/Nothing is queued/)).toBeTruthy()
    expect(screen.queryByTestId('ci-queue-clears')).toBeNull()
  })

  it('names the empty sections, the missing estimates and every kind of owner', () => {
    const rows = [
      buildCiQueueRow(
        {
          state: 'running',
          owner: { epicKey: 'e', sliceKey: '03', itemKey: null },
          estimated: false,
          percent: null,
          tests: null,
          overdue: true,
        },
        1,
      ),
      buildCiQueueRow(
        {
          state: 'running',
          owner: { epicKey: 'e', sliceKey: null, itemKey: null },
          estimated: false,
          percent: null,
          tests,
        },
        2,
      ),
      buildCiQueueRow(
        {
          state: 'running',
          owner: null,
          estimated: false,
          percent: null,
          tests: { ...tests, failed: 0, passed: 0, done: 0, total: 10 },
        },
        3,
      ),
    ]
    const { rerender } = renderTracker(<CiQueuePanel queue={buildCiQueuePanelModel({ rows })} />)
    expect(screen.getByText(/No estimates yet/)).toBeTruthy()
    expect(screen.getByText('Nothing is waiting: the next run starts at once.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'e › 03' }).getAttribute('href')).toBe('/stages/e:03')
    expect(screen.getByRole('link', { name: 'e' }).getAttribute('href')).toBe('/epics/e')
    expect(screen.getByText('No test counts from this run yet')).toBeTruthy()
    expect(screen.getByRole('img', { name: '5 tests run, 5 passed, 0 failed' })).toBeTruthy()
    expect(screen.getAllByRole('progressbar', { name: 'Running, no estimate yet' })).toHaveLength(3)
    const waiting = buildCiQueueRow(
      { state: 'waiting', owner: null, estimated: true, percent: null, tests: null },
      4,
    )
    rerender(<CiQueuePanel queue={buildCiQueuePanelModel({ rows: [waiting] })} />)
    expect(screen.getByText('Nothing is running.')).toBeTruthy()
    expect(screen.getByRole('progressbar', { name: 'Waiting, no estimate yet' })).toBeTruthy()
  })
})
