import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { StageStepsTable } from './StageStepsTable'
import { buildStageStepRow } from '../../fixtures/groupA'
import { FIXTURE_NOW } from '../../../fixtures'

// design-system-tracker-1 4.2.
const meta: Meta<typeof StageStepsTable> = {
  title: 'Organisms/Tracker/StageStepsTable',
  component: StageStepsTable,
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'], // until the baselines are captured (yarn test:visual:update, needs Docker)
}
export default meta
type Story = StoryObj<typeof StageStepsTable>

const now = FIXTURE_NOW.toISOString()

export const Default: Story = {
  render: () => (
    <StageStepsTable
      now={now}
      steps={[
        buildStageStepRow({ leaf: false, title: 'A parent step', status: 'in_progress' }, 1),
        buildStageStepRow({ depth: 1, status: 'done', ci: null }, 2),
        buildStageStepRow(
          {
            depth: 1,
            status: 'planned',
            ready: true,
            startedAt: null,
            estimateLabel: null,
            prs: 0,
            ci: null,
            tests: { passing: 0, failing: 0, total: 0 },
          },
          3,
        ),
        buildStageStepRow(
          {
            status: 'blocked',
            ci: {
              text: 'run 4127 failed at lint',
              failed: true,
              href: 'https://example.test/runs/4127',
              state: 'failed',
            },
          },
          4,
        ),
      ]}
    />
  ),
}

export const Empty: Story = { render: () => <StageStepsTable steps={[]} /> }
