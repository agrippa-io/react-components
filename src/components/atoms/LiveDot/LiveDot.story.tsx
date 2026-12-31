import type { Meta, StoryObj } from '@storybook/react-vite'

import { LiveDot } from './LiveDot'

const meta: Meta<typeof LiveDot> = {
  title: 'Atoms/LiveDot',
  component: LiveDot,
  args: {},
}
export default meta

type Story = StoryObj<typeof LiveDot>

export const Default: Story = {}
export const Idle: Story = { args: { live: false } }
export const Warning: Story = { args: { tone: 'warning' } }
