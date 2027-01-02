import React from 'react'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  buildMergeQueueLane,
  buildMergeQueueModel,
  buildMergeQueuePanelProps,
  buildMergeQueuePr,
} from '../../fixtures'
import { renderTracker } from '../../molecules/shared/renderTracker'
import type { MergeQueuePrCiModel } from '../../types'
import { MergeQueuePanel } from './MergeQueuePanel'

const ci = (over: Partial<MergeQueuePrCiModel>): MergeQueuePrCiModel => ({
  state: 'waiting',
  host: 'dev-laptop',
  timing: 'waited 1 min · starts in about 2 min',
  percent: null,
  overdue: false,
  farBack: false,
  place: 'next in line',
  ahead: 0,
  words: 'ci-local next in line on dev-laptop',
  tests: null,
  ...over,
})

describe('MergeQueuePanel', () => {
  it('shows a lane with its PRs in order, what a blocked one waits for and a running ci run', () => {
    renderTracker(<MergeQueuePanel {...buildMergeQueuePanelProps()} className="x" />)
    const lane = screen.getByRole('region', { name: 'Merge lane agrippa-io/react-components' })
    expect(
      within(lane).getByRole('heading', { name: 'agrippa-io/react-components · 2' }),
    ).toBeTruthy()
    const rows = within(lane).getAllByTestId('merge-queue-row')
    expect(rows).toHaveLength(2)
    expect(rows[0].getAttribute('aria-label')).toBe('agrippa-io/react-components#201, Next')
    expect(within(rows[0]).getByRole('link', { name: '#201' }).getAttribute('href')).toBe(
      'https://example.test/pr/201',
    )
    expect(
      within(rows[0]).getByRole('link', { name: 'design-system-tracker-1 › 3.1' }),
    ).toBeTruthy()
    expect(within(rows[0]).getByText(/ci-local running on dev-laptop/)).toBeTruthy()
    expect(within(rows[0]).getByTestId('merge-ci-tests').textContent).toContain(
      '123 of 200 tests run · 120 passed · 1 failed',
    )
    expect(
      within(rows[0]).getByRole('progressbar', { name: 'Checks 60% through their usual time' }),
    ).toBeTruthy()
    expect(
      within(rows[1])
        .getByRole('link', { name: 'agrippa-io/react-components#201' })
        .getAttribute('href'),
    ).toBe('#merge-pr-agrippa-io-react-components-201')
    expect(within(rows[1]).getByText('for 20 min')).toBeTruthy()
    expect(screen.queryByTestId('merge-holds')).toBeNull()
  })

  it('notes a mode that does not merge by the graph, a stale runner and an empty queue', () => {
    renderTracker(
      <MergeQueuePanel
        {...buildMergeQueuePanelProps()}
        queue={buildMergeQueueModel({ mode: 'observe', stale: true, lanes: [] })}
      />,
    )
    expect(screen.getByText(/mergeGraph is on observe/)).toBeTruthy()
    expect(screen.getByText(/has not reported the queue for over 2 min/)).toBeTruthy()
    expect(screen.getByText(/No PR of this organisation is waiting to merge/)).toBeTruthy()
  })

  it('lists the lanes that are held up and shows each lane hold', () => {
    const held = buildMergeQueueLane(
      {
        repo: 'agrippa-io/a',
        hold: {
          kind: 'no_run',
          pr: 'agrippa-io/a#5',
          label: 'No ci-local run',
          text: '#5 is at the head.',
          attention: true,
        },
        prs: [
          buildMergeQueuePr(
            {
              pr: 'agrippa-io/a#5',
              state: 'waiting_checks',
              ci: ci({ state: 'none', words: 'none' }),
              epicKey: null,
              itemKey: null,
              waitsFor: [],
            },
            5,
          ),
        ],
      },
      1,
    )
    const calm = buildMergeQueueLane(
      {
        repo: 'agrippa-io/b',
        hold: {
          kind: 'checks',
          pr: 'agrippa-io/b#6',
          label: 'Checks running',
          text: 'ok',
          attention: false,
        },
        prs: [
          buildMergeQueuePr(
            {
              pr: 'agrippa-io/b#6',
              state: 'blocked',
              waitsFor: ['@agrippa-io/x@1.0.0', 'agrippa-io/b#6'],
              ci: ci({ farBack: true, ahead: 2, place: '3rd in line' }),
            },
            6,
          ),
        ],
      },
      2,
    )
    const second = buildMergeQueueLane(
      {
        repo: 'agrippa-io/c',
        hold: { kind: 'edge', pr: 'agrippa-io/c#7', label: 'Held', text: 't', attention: true },
        prs: [buildMergeQueuePr({ pr: 'agrippa-io/c#7', ci: ci({ ahead: 1, farBack: true }) }, 7)],
      },
      3,
    )
    renderTracker(
      <MergeQueuePanel
        queue={buildMergeQueueModel({ lanes: [held, calm, second] })}
        now="2026-01-15T12:00:00Z"
      />,
    )
    const holds = screen.getByTestId('merge-holds')
    expect(within(holds).getByText('2 lanes are held up')).toBeTruthy()
    expect(within(holds).getByRole('link', { name: 'a' }).getAttribute('href')).toBe(
      '#merge-pr-agrippa-io-a-5',
    )
    expect(
      screen.getAllByTestId('merge-lane-hold').map((e) => e.getAttribute('data-hold')),
    ).toEqual(['no_run', 'checks', 'edge'])
    expect(screen.getByText(/No ci-local run: it waits for a ci-ok/)).toBeTruthy()
    expect(screen.getByText('@agrippa-io/x@1.0.0')).toBeTruthy()
    expect(
      screen.getByText(/⚠ ci-local 3rd in line on dev-laptop: 2 runs get a slot first/),
    ).toBeTruthy()
    expect(screen.getByText(/1 run gets a slot first/)).toBeTruthy()
  })

  it('says one lane is held up, and shows a run that waits without trouble and a running run without tests', () => {
    const lane = buildMergeQueueLane(
      {
        repo: 'agrippa-io/a',
        hold: {
          kind: 'failed',
          pr: 'agrippa-io/a#5',
          label: 'Head failed',
          text: 'x',
          attention: true,
        },
        prs: [
          buildMergeQueuePr({ pr: 'agrippa-io/a#5', state: 'failed', ci: ci({}) }, 5),
          buildMergeQueuePr(
            {
              pr: 'agrippa-io/a#6',
              state: 'ready',
              ci: ci({
                state: 'running',
                tests: { passed: 1, failed: 0, skipped: 0, done: 1, total: null },
                percent: null,
                overdue: true,
              }),
            },
            6,
          ),
        ],
      },
      1,
    )
    renderTracker(
      <MergeQueuePanel
        queue={buildMergeQueueModel({ lanes: [lane] })}
        now="2026-01-15T12:00:00Z"
      />,
    )
    expect(screen.getByText('1 lane is held up')).toBeTruthy()
    expect(screen.getByText(/ci-local next in line on dev-laptop/)).toBeTruthy()
    expect(screen.getByTestId('merge-ci-tests').textContent).toBe(
      '1 tests run · 1 passed · 0 failed',
    )
    expect(
      screen.getByRole('progressbar', { name: 'Checks running, no estimate yet' }),
    ).toBeTruthy()
  })
})
