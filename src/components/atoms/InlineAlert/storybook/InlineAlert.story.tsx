import type { Meta, StoryObj } from '@storybook/react-vite'

import { InlineAlert } from '../InlineAlert'

const meta: Meta<typeof InlineAlert> = {
  title: 'Atoms/InlineAlert',
  component: InlineAlert,
  args: { severity: 'warning', children: 'The plan changed since this run: run preflight again.' },
}
export default meta

type Story = StoryObj<typeof InlineAlert>

export const Default: Story = {}
export const WithTitle: Story = {
  args: { severity: 'error', title: 'Something went wrong', children: 'Please try again.' },
}
export const Outlined: Story = {
  args: { severity: 'success', variant: 'outlined', children: 'Saved.' },
}
