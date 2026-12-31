import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Stack } from '@mui/material'

import { HealthStatusIcon } from './HealthStatusIcon'

const meta: Meta<typeof HealthStatusIcon> = {
  title: 'Atoms/HealthStatusIcon',
  component: HealthStatusIcon,
  args: { status: 'healthy' },
  argTypes: {
    status: { control: 'select', options: ['healthy', 'unstable', 'unavailable', 'inactive'] },
  },
}
export default meta
type Story = StoryObj<typeof HealthStatusIcon>

export const Default: Story = {}

export const AllStatuses: Story = {
  render: () => (
    <Stack direction="row" gap={2}>
      {(['healthy', 'unstable', 'unavailable', 'inactive'] as const).map((s) => (
        <HealthStatusIcon key={s} status={s} />
      ))}
      <HealthStatusIcon />
    </Stack>
  ),
}
