import type { Meta, StoryObj } from '@storybook/react-vite'

import { ConfirmDialog } from './ConfirmDialog'

const meta: Meta<typeof ConfirmDialog> = {
  title: 'Molecules/ConfirmDialog',
  component: ConfirmDialog,
  parameters: { layout: 'fullscreen' },
  args: {
    open: true,
    onClose: () => {},
    title: 'Delete project',
    description: 'This removes the project and its keys.',
    onConfirm: () => {},
  },
}
export default meta

type Story = StoryObj<typeof ConfirmDialog>

export const Default: Story = {}
export const Typed: Story = { args: { confirmationText: 'my-project' } }
export const Loading: Story = { args: { loading: true } }
