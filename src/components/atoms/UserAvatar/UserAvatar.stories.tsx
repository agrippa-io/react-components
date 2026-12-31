import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Stack } from '@mui/material'

import { UserAvatar } from './UserAvatar'

const meta: Meta<typeof UserAvatar> = {
  title: 'Atoms/UserAvatar',
  component: UserAvatar,
  args: { user: { displayName: 'Ada Lovelace' } },
}
export default meta
type Story = StoryObj<typeof UserAvatar>

export const Default: Story = {}

export const NoUser: Story = { args: { user: null } }

export const WithPicture: Story = {
  args: {
    user: {
      displayName: 'Ada Lovelace',
      avatarUrl:
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="gray"/></svg>',
    },
  },
}

export const Sizes: Story = {
  render: (args) => (
    <Stack direction="row" gap={2}>
      <UserAvatar {...args} />
      <UserAvatar {...args} sx={{ width: 48, height: 48 }} />
    </Stack>
  ),
}
