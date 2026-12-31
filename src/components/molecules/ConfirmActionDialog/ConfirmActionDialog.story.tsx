import type { Meta, StoryObj } from '@storybook/react-vite'

import { ConfirmActionDialog } from './ConfirmActionDialog'

const meta: Meta<typeof ConfirmActionDialog> = {
  title: 'Molecules/ConfirmActionDialog',
  component: ConfirmActionDialog,
  parameters: { layout: 'fullscreen' },
  args: {
    open: true,
    onClose: () => {},
    title: 'Finalize invoice',
    effect: 'Finalizing INV-0042 locks its line items.',
    confirmLabel: 'Finalize',
    onConfirm: () => {},
  },
}
export default meta

type Story = StoryObj<typeof ConfirmActionDialog>

export const Default: Story = {}
export const Typed: Story = {
  args: {
    confirmColor: 'error',
    confirmLabel: 'Void',
    typedConfirmation: { value: 'INV-0042', name: 'the invoice number' },
  },
}
export const Busy: Story = { args: { loading: true } }
export const WithError: Story = { args: { error: 'The invoice is already final.' } }
