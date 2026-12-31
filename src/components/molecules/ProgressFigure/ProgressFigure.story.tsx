import type { Meta, StoryObj } from '@storybook/react-vite'

import { ProgressFigure } from './ProgressFigure'

const meta: Meta<typeof ProgressFigure> = {
  title: 'Molecules/ProgressFigure',
  component: ProgressFigure,
  args: { label: 'Steps done', value: '12 / 20' },
}
export default meta

type Story = StoryObj<typeof ProgressFigure>

export const Default: Story = {}
export const WithNote: Story = { args: { note: '60% complete' } }
export const Warn: Story = { args: { tone: 'warn', value: '3 blocked', note: 'needs a decision' } }
