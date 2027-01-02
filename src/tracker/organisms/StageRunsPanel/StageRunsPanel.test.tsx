import React from 'react'
import { screen, within } from '@testing-library/react'

import { StageRunsPanel } from './StageRunsPanel'
import { DesignSystemProvider } from '../../../provider/DesignSystemProvider'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { buildStageJob, buildStageRun, buildStepJob } from '../../fixtures/groupA'
import { FIXTURE_NOW } from '../../../fixtures'

describe('StageRunsPanel', () => {
  it('shows the stage job and its step jobs, the heartbeat ages from the provider clock', () => {
    buildStageRun.reset()
    buildStepJob.reset()
    const run = buildStageRun({
      job: buildStageJob({ exitCode: 0, error: 'boom' }),
      steps: buildStepJob.list(2),
    })
    renderTracker(
      <DesignSystemProvider now={() => FIXTURE_NOW}>
        <StageRunsPanel runs={[run]} className="x" />
      </DesignSystemProvider>,
    )
    expect(screen.getByText('latest running')).toBeInTheDocument()
    const group = screen.getByRole('group', { name: 'Run run-0001' })
    expect(within(group).getByText('Stage job')).toBeInTheDocument()
    expect(within(group).getByText(/attempt 1 · heartbeat 2m ago · exit 0/)).toBeInTheDocument()
    expect(within(group).getByText('boom')).toBeInTheDocument()
    expect(within(group).getByLabelText('Last log lines')).toHaveTextContent('started wave 1')
    expect(within(group).getByRole('link', { name: '1.1' })).toHaveAttribute(
      'href',
      '/steps/demo-1:1.1',
    )
    expect(within(group).getAllByText(/attempt 1 · heartbeat 1m ago/)).toHaveLength(2)
  })

  it('a step job shows its heartbeat only while running, and its error', () => {
    const run = buildStageRun({
      job: null,
      steps: [
        buildStepJob({ state: 'failed', error: 'lint', heartbeatAt: null }),
        buildStepJob({ state: 'finished' }, 2),
      ],
    })
    renderTracker(<StageRunsPanel runs={[run]} now={FIXTURE_NOW.toISOString()} />)
    expect(screen.getByText('attempt 1 · lint')).toBeInTheDocument()
    expect(screen.queryByText(/heartbeat/)).toBeNull()
    expect(screen.queryByText('Stage job')).toBeNull()
  })

  it('a job with no heartbeat or exit code and an unknown state', () => {
    const run = buildStageRun({
      runState: 'weird',
      job: buildStageJob({ heartbeatAt: null, lastLog: [] }),
    })
    renderTracker(<StageRunsPanel runs={[run]} now={FIXTURE_NOW.toISOString()} />)
    expect(screen.getAllByText('weird')[0]).toBeInTheDocument()
    expect(screen.getByText('attempt 1')).toBeInTheDocument()
    expect(screen.queryByLabelText('Last log lines')).toBeNull()
  })

  it('says so with no runs', () => {
    renderTracker(<StageRunsPanel runs={[]} />)
    expect(screen.getByText('No orchestrator runs yet.')).toBeInTheDocument()
  })
})
