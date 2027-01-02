import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { AttentionPanel } from './AttentionPanel'
import { buildAttentionItem } from '../../fixtures/groupA'

// design-system-tracker-1 4.2.
const meta: Meta<typeof AttentionPanel> = {
  title: 'Organisms/Tracker/AttentionPanel',
  component: AttentionPanel,
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'], // until the baselines are captured (yarn test:visual:update, needs Docker)
}
export default meta
type Story = StoryObj<typeof AttentionPanel>

export const Default: Story = {
  render: () => (
    <AttentionPanel
      items={[
        buildAttentionItem({}, 1),
        buildAttentionItem(
          { code: 'stale_step', level: 'warning', message: 'Step `1.2` has not moved in 3 days' },
          2,
        ),
        buildAttentionItem(
          { code: 'note', level: 'info', href: null, message: 'An **info** signal with no step' },
          3,
        ),
      ]}
    />
  ),
}

export const Empty: Story = { render: () => <AttentionPanel items={[]} /> }
