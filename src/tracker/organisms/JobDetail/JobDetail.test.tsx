import React from 'react'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  buildJobAttempt,
  buildJobDetailModel,
  buildJobDetailProps,
  buildJobTarget,
} from '../../fixtures'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { JobDetail } from './JobDetail'

describe('JobDetail', () => {
  it('shows the step, its PRs, the log tail, the attempts and the facts', () => {
    renderTracker(<JobDetail {...buildJobDetailProps()} className="x" />)
    const aside = screen.getByRole('complementary', { name: 'Job detail' })
    expect(within(aside).getByRole('heading', { name: '3.1' })).toBeTruthy()
    expect(within(aside).getByRole('link', { name: '3.1' }).getAttribute('href')).toBe(
      '/steps/design-system-tracker-1:3.1',
    )
    expect(within(aside).getByText('Write the view models')).toBeTruthy()
    expect(within(aside).getByText(/react-components PR 204/)).toBeTruthy()
    expect(within(aside).getByText(/reading the slice file/)).toBeTruthy()
    expect(
      within(aside)
        .getAllByRole('listitem', { name: /Attempt/ })
        .map((e) => e.getAttribute('aria-label')),
    ).toEqual(['Attempt 2', 'Attempt 1'])
    expect(within(aside).getByText(/exit 1/)).toBeTruthy()
    expect(within(aside).getByText('tsc failed')).toBeTruthy()
    expect(within(aside).getByText(/so far/)).toBeTruthy()
    expect(within(aside).getByRole('link', { name: 'Close' }).getAttribute('href')).toBe(
      '/runs/run-0001-abcdef12',
    )
    expect(within(aside).getByRole('link', { name: 'design-system-tracker-1' })).toBeTruthy()
  })

  it('says so when the run has no such job', () => {
    renderTracker(<JobDetail {...buildJobDetailProps()} job={null} />)
    expect(screen.getByText('This run has no such job.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Close' })).toBeTruthy()
  })

  it('shows the error of a failed job, an empty log and no attempts', () => {
    const job = buildJobDetailModel(
      { state: 'failed', error: 'exit 2', lastLog: [], pid: null, exitCode: 2, startedAt: null },
      1,
    )
    renderTracker(<JobDetail {...buildJobDetailProps()} job={job} attempts={[]} />)
    expect(screen.getAllByText('exit 2').length).toBeGreaterThan(0)
    expect(screen.getByText('No output yet.')).toBeTruthy()
    expect(screen.getByText('Not started yet.')).toBeTruthy()
  })

  it('shows a step with a result and no PR, and one missing from the report', () => {
    const target = buildJobTarget({}, 1)
    const item = {
      ...target.item!,
      result: 'Moved **all** of it',
      links: [],
      status: 'done' as const,
    }
    const { rerender } = renderTracker(
      <JobDetail {...buildJobDetailProps()} target={{ ...target, item }} />,
    )
    expect(screen.getByText('No PR yet')).toBeTruthy()
    expect(screen.getByText(/Moved/)).toBeTruthy()
    rerender(<JobDetail {...buildJobDetailProps()} target={{ ...target, item: null }} />)
    expect(screen.getByText('Item 3.1 isn’t in the epic’s report.')).toBeTruthy()
    rerender(
      <JobDetail
        {...buildJobDetailProps()}
        job={buildJobDetailModel({ itemKey: null }, 1)}
        target={{ ...target, item: null }}
      />,
    )
    expect(screen.getByText('Item ? isn’t in the epic’s report.')).toBeTruthy()
  })

  it('shows the slice of a stage job, and a slice missing from the report', () => {
    const target = buildJobTarget({}, 1)
    const job = buildJobDetailModel({ kind: 'stage', name: 'stage shell 03', itemKey: null }, 1)
    const { rerender } = renderTracker(
      <JobDetail {...buildJobDetailProps()} job={job} target={target} />,
    )
    expect(screen.getByRole('link', { name: '03' }).getAttribute('href')).toBe(
      '/stages/design-system-tracker-1:03',
    )
    expect(screen.getByText('4 steps')).toBeTruthy()
    rerender(
      <JobDetail
        {...buildJobDetailProps()}
        job={job}
        target={{ ...target, slice: { ...target.slice!, stepCount: 1 } }}
      />,
    )
    expect(screen.getByText('1 step')).toBeTruthy()
    rerender(
      <JobDetail {...buildJobDetailProps()} job={job} target={{ slice: null, item: null }} />,
    )
    expect(screen.getByText('Slice 03 isn’t in the epic’s report.')).toBeTruthy()
  })

  it('reads an attempt that never started', () => {
    renderTracker(
      <JobDetail
        {...buildJobDetailProps()}
        attempts={[
          buildJobAttempt(
            { startedAt: null, endedAt: null, exitCode: null, error: null, state: 'running' },
            3,
          ),
        ]}
      />,
    )
    expect(screen.getByRole('listitem', { name: 'Attempt 3' }).textContent).toContain('—')
  })
})
