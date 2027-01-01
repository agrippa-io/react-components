import React from 'react'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderTracker } from '../../molecules/shared/renderTracker'
import { buildRunRow, buildRunsTableProps } from '../../fixtures'
import { RunsTable } from './RunsTable'

const jobs = (n: { pending: number; running: number; finished: number; failed: number }) => n

describe('RunsTable', () => {
  it('lists the runs with links, states, durations and a note for review unblocking', () => {
    buildRunRow.reset()
    renderTracker(<RunsTable {...buildRunsTableProps()} className="x" />)
    expect(screen.getByRole('table', { name: 'Runs' })).toBeTruthy()
    const link = screen.getByRole('link', { name: 'Run run-0001-abcdef12' })
    expect(link.getAttribute('href')).toBe('/runs/run-0001-abcdef12')
    expect(
      screen.getAllByRole('link', { name: 'design-system-tracker-1' })[0].getAttribute('href'),
    ).toBe('/epics/design-system-tracker-1')
    expect(screen.getByText('Finished')).toBeTruthy()
    expect(screen.getAllByText('unblocks on review')).toHaveLength(1)
    expect(screen.getAllByText(/so far/).length).toBe(2)
    expect(screen.getByText('28m')).toBeTruthy()
  })

  it('draws no job bar for a run with no jobs yet, and one once it has jobs', () => {
    const empty = buildRunRow({ jobs: jobs({ pending: 0, running: 0, finished: 0, failed: 0 }) }, 5)
    const { container, rerender } = renderTracker(
      <RunsTable runs={[empty]} now={empty.createdAt} />,
    )
    expect(screen.getByText('No jobs yet')).toBeTruthy()
    expect(container.querySelector('table [aria-hidden="true"]')).toBeNull()
    rerender(<RunsTable runs={[buildRunRow({}, 6)]} now={empty.createdAt} />)
    expect(container.querySelector('table [aria-hidden="true"]')).not.toBeNull()
  })
})
