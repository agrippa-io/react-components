import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { UserActionsPanel } from './UserActionsPanel'
import { buildUserAction, buildUserActionsSummary } from '../../fixtures/groupC'

// design-system-tracker-1 4.2.
const meta: Meta<typeof UserActionsPanel> = {
  title: 'Organisms/Tracker/UserActionsPanel',
  component: UserActionsPanel,
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'], // until the baselines are captured (yarn test:visual:update, needs Docker)
}
export default meta
type Story = StoryObj<typeof UserActionsPanel>

const actions = [
  buildUserAction({}, 1),
  buildUserAction(
    {
      readiness: 'waiting',
      readinessLabel: 'Waiting on 2.1',
      readinessTone: 'wip',
      guideText: 'Guide being written',
      guideProgress: null,
      walkthrough: null,
    },
    2,
  ),
  buildUserAction(
    {
      readiness: 'failed',
      readinessLabel: 'Guide failed: no access',
      readinessTone: 'blocked',
      hasGuide: false,
      walkthrough: null,
    },
    3,
  ),
]

export const Default: Story = {
  render: () => (
    <UserActionsPanel
      actions={actions}
      summary={buildUserActionsSummary({ ready: 1, open: 3, guideMissing: 1 })}
    />
  ),
}

export const WithGuides: Story = {
  render: () => (
    <UserActionsPanel
      actions={actions}
      summary={buildUserActionsSummary({ ready: 1, open: 3, guideMissing: 1 })}
      renderGuide={(a) => <div>The guide of step {a.stepKey}.</div>}
    />
  ),
}
