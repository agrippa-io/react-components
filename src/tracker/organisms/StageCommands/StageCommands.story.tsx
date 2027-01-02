import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { StageCommands } from './StageCommands'
import { buildStageCommand } from '../../fixtures/groupA'

// design-system-tracker-1 4.2.
const meta: Meta<typeof StageCommands> = {
  title: 'Organisms/Tracker/StageCommands',
  component: StageCommands,
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'], // until the baselines are captured (yarn test:visual:update, needs Docker)
}
export default meta
type Story = StoryObj<typeof StageCommands>

export const Default: Story = {
  render: () => <StageCommands commands={buildStageCommand.list(3)} />,
}
