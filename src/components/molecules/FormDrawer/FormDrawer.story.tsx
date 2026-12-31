import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextField } from '@mui/material'

import { FormDrawer } from './FormDrawer'

const meta: Meta<typeof FormDrawer> = {
  title: 'Molecules/FormDrawer',
  component: FormDrawer,
  parameters: { layout: 'fullscreen' },
  args: {
    open: true,
    onClose: () => {},
    title: 'New group',
    onSubmit: () => {},
    children: <TextField label="Name" fullWidth margin="dense" />,
  },
}
export default meta

type Story = StoryObj<typeof FormDrawer>

export const Default: Story = {}
export const Busy: Story = { args: { busy: true } }
export const WithError: Story = { args: { error: 'The name is already taken.' } }
export const SubmitDisabled: Story = { args: { submitDisabled: true } }
