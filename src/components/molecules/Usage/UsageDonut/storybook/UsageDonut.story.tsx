import type { Meta, StoryObj } from '@storybook/react-vite'

import { UsageDonut } from '../UsageDonut'

const meta: Meta<typeof UsageDonut> = {
  title: 'Components / molecules / Usage / UsageDonut',
  component: UsageDonut,
  args: { percent: 30, label: 'Usage this month' },
  argTypes: { percent: { control: { type: 'range', min: 0, max: 130, step: 1 } } },
}
export default meta

type Story = StoryObj<typeof UsageDonut>

export const Under50: Story = { args: { percent: 30 } }

export const From50To80: Story = { args: { percent: 65 } }

export const From80To100: Story = { args: { percent: 92 } }

export const Over: Story = { args: { percent: 118 } }

export const Large: Story = { args: { percent: 64, size: 96, thickness: 10 } }

export const CustomCenter: Story = { args: { percent: 45, size: 64, centerLabel: '$45' } }

export const NoCenterLabel: Story = { args: { percent: 45, centerLabel: null } }
