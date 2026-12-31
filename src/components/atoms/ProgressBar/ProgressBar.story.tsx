import type { Meta, StoryObj } from '@storybook/react-vite'

import { ProgressBar } from './ProgressBar'

const meta: Meta<typeof ProgressBar> = {
  title: 'Atoms/ProgressBar',
  component: ProgressBar,
  args: { value: 40, label: 'Progress' },
}
export default meta

type Story = StoryObj<typeof ProgressBar>

export const Default: Story = {}
export const Indeterminate: Story = { args: { value: undefined } }
export const Thick: Story = { args: { height: 8 } }
