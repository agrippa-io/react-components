import type { Meta, StoryObj } from '@storybook/react-vite'

import { ScoreBar } from './ScoreBar'

const meta: Meta<typeof ScoreBar> = {
  title: 'Molecules/ScoreBar',
  component: ScoreBar,
  args: { label: 'Testing', score: 72 },
}
export default meta

type Story = StoryObj<typeof ScoreBar>

export const Good: Story = { args: { score: 92 } }
export const NeedsWork: Story = {}
export const Poor: Story = { args: { score: 31 } }
export const Medium: Story = { args: { size: 'medium', label: 'Overall' } }
