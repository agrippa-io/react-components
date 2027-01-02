import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { StageProgressPanel } from './StageProgressPanel'
import { buildStageProgress } from '../../fixtures/groupA'

// design-system-tracker-1 4.2.
const meta: Meta<typeof StageProgressPanel> = {
  title: 'Organisms/Tracker/StageProgressPanel',
  component: StageProgressPanel,
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'], // until the baselines are captured (yarn test:visual:update, needs Docker)
}
export default meta
type Story = StoryObj<typeof StageProgressPanel>

export const Default: Story = {
  render: () => <StageProgressPanel progress={buildStageProgress()} />,
}

export const OverEstimate: Story = {
  render: () => <StageProgressPanel progress={{ ...buildStageProgress(), elapsedMinutes: 400 }} />,
}

export const NotStarted: Story = {
  render: () => (
    <StageProgressPanel
      progress={{
        ...buildStageProgress(),
        percent: 0,
        steps: { total: 0, closed: 0, byStatus: {} },
        estimate: {
          totalMinutes: null,
          remainingMinutes: null,
          doneMinutes: 0,
          source: 'steps',
          unestimatedSteps: 0,
        },
        elapsedMinutes: null,
        criteria: { done: 0, total: 0 },
      }}
    />
  ),
}
