import type { Meta, StoryObj } from '@storybook/react-vite'

import { Spinner } from './Spinner'

const meta: Meta<typeof Spinner> = {
  title: 'Atoms/Spinner',
  component: Spinner,
  args: {},
}
export default meta

type Story = StoryObj<typeof Spinner>

export const Default: Story = {}
export const Small: Story = { args: { size: 14 } }
