import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { StagePlan } from './StagePlan'
import { buildStagePlanStep, buildStageWave } from '../../fixtures/groupA'

// design-system-tracker-1 4.2.
const meta: Meta<typeof StagePlan> = {
  title: 'Organisms/Tracker/StagePlan',
  component: StagePlan,
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'], // until the baselines are captured (yarn test:visual:update, needs Docker)
}
export default meta
type Story = StoryObj<typeof StagePlan>

const steps = [
  buildStagePlanStep({ status: 'done', ready: false }, 1),
  buildStagePlanStep({ status: 'planned', ready: true, dependsOn: ['1.1'] }, 2),
  buildStagePlanStep({ status: 'in_progress', ready: false, dependsOn: ['1.1'] }, 3),
  buildStagePlanStep({ status: 'planned', ready: false, dependsOn: ['1.2', '1.3'] }, 4),
]

export const Default: Story = {
  render: () => (
    <StagePlan
      steps={steps}
      plan={[
        buildStageWave({ mode: 'serial', status: 'done', steps: ['1.1'] }, 1),
        buildStageWave({ mode: 'parallel', status: 'in_progress', steps: ['1.2', '1.3'] }, 2),
        buildStageWave({ mode: 'serial', status: 'planned', steps: ['1.4', 'ghost'] }, 3),
      ]}
    />
  ),
}

export const NothingReady: Story = {
  render: () => (
    <StagePlan
      steps={steps.map((s) => ({ ...s, ready: false }))}
      plan={[buildStageWave({ steps: ['1.1', '1.2'] }, 1)]}
    />
  ),
}

export const Empty: Story = { render: () => <StagePlan plan={[]} steps={[]} /> }
