import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { StageRunsPanel } from './StageRunsPanel'
import { buildStageJob, buildStageRun, buildStepJob } from '../../fixtures/groupA'
import { FIXTURE_NOW } from '../../../fixtures'

// design-system-tracker-1 4.2.
const meta: Meta<typeof StageRunsPanel> = {
  title: 'Organisms/Tracker/StageRunsPanel',
  component: StageRunsPanel,
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'], // until the baselines are captured (yarn test:visual:update, needs Docker)
}
export default meta
type Story = StoryObj<typeof StageRunsPanel>

const now = FIXTURE_NOW.toISOString()

export const Default: Story = {
  render: () => (
    <StageRunsPanel
      now={now}
      runs={[
        buildStageRun({}, 1),
        buildStageRun(
          {
            runState: 'finished',
            job: buildStageJob({ state: 'finished', exitCode: 0 }),
            steps: [buildStepJob({ state: 'finished' }, 1)],
          },
          2,
        ),
      ]}
    />
  ),
}

export const Failed: Story = {
  render: () => (
    <StageRunsPanel
      now={now}
      runs={[
        buildStageRun({
          runState: 'failed',
          job: buildStageJob({
            state: 'failed',
            exitCode: 1,
            error: 'The stage job exited',
            lastLog: ['lint failed', 'exit 1'],
          }),
          steps: [buildStepJob({ state: 'failed', error: 'lint' }, 1)],
        }),
      ]}
    />
  ),
}

export const Empty: Story = { render: () => <StageRunsPanel runs={[]} /> }
