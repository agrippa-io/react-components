import React from 'react'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { buildRunRow } from '../../fixtures'
import { renderThemed } from '../../molecules/renderThemed'
import { jobSummary, runDuration } from '../../runs'
import { ActiveRuns } from './ActiveRuns'

const at = '2026-11-22T10:00:00.000Z'
const now = '2026-11-22T10:12:00.000Z'
const run = (id: string, over = {}) =>
  buildRunRow({
    id,
    epics: ['a-1'],
    createdAt: at,
    finishedAt: null,
    actor: 'claude',
    unblockOnReview: false,
    jobs: { pending: 1, running: 1, finished: 2, failed: 0 },
    ...over,
  })
const id1 = '11111111-0000-4000-8000-000000000001'
const id2 = '22222222-0000-4000-8000-000000000002'

describe('ActiveRuns', () => {
  it('renders nothing when no run is going', () => {
    const { container } = renderThemed(<ActiveRuns epicKey="a-1" runs={[]} now={now} />)
    expect(container.textContent).toBe('')
  })

  it('shows progress, start, actor and duration so far, linking to the run page', () => {
    renderThemed(<ActiveRuns epicKey="a-1" runs={[run(id1)]} now={now} />)
    const section = within(screen.getByRole('region', { name: 'Active run' }))
    expect(section.getByRole('link', { name: `Follow run ${id1}` }).getAttribute('href')).toBe(
      `/runs/${id1}`,
    )
    expect(section.getByText('Running')).toBeTruthy()
    expect(section.getByText('2/4 jobs finished · 1 running · 1 pending')).toBeTruthy()
    expect(section.getByText(/by claude · 12m so far/)).toBeTruthy()
    expect(section.getByRole('link', { name: 'All runs of this epic' }).getAttribute('href')).toBe(
      '/runs?epic=a-1',
    )
    expect(section.queryByText(/unblocks on review/)).toBeNull()
    expect(section.queryByText(/with/)).toBeNull()
  })

  it('counts several runs, says when one unblocks on review and links the other epics', () => {
    renderThemed(
      <ActiveRuns
        epicKey="a-1"
        now={now}
        runs={[run(id1, { unblockOnReview: true }), run(id2, { epics: ['a-1', 'b-1', 'c-1'] })]}
      />,
    )
    const section = within(screen.getByRole('region', { name: 'Active runs' }))
    expect(section.getByText('2 active runs')).toBeTruthy()
    expect(section.getByText(/unblocks on review/)).toBeTruthy()
    expect(section.getByRole('link', { name: 'b-1' }).getAttribute('href')).toBe('/epics/b-1')
    expect(section.queryByRole('link', { name: 'a-1' })).toBeNull()
  })
})

describe('run helpers', () => {
  it('summarises jobs and measures durations', () => {
    expect(jobSummary({ jobs: { pending: 0, running: 0, finished: 0, failed: 0 } })).toBe(
      'No jobs yet',
    )
    expect(jobSummary({ jobs: { pending: 1, running: 1, finished: 1, failed: 1 } })).toBe(
      '1/4 jobs finished · 1 running · 1 failed · 1 pending',
    )
    expect(runDuration({ createdAt: at, finishedAt: '2026-11-22T11:05:00.000Z' }, now)).toBe(
      '1h 05m',
    )
    expect(runDuration({ createdAt: at, finishedAt: null }, '2026-11-24T13:00:00.000Z')).toBe(
      '2d 3h',
    )
    expect(runDuration({ createdAt: at, finishedAt: null }, '2026-11-22T10:00:45.000Z')).toBe('45s')
  })
})
