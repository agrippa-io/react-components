import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Stack } from '@mui/material'

import { OAuthProviderIcon } from './OAuthProviderIcon'

const meta: Meta<typeof OAuthProviderIcon> = {
  title: 'Atoms/OAuthProviderIcon',
  component: OAuthProviderIcon,
  args: { provider: 'google', fontSize: 'large' },
  argTypes: {
    provider: { control: 'select', options: ['google', 'apple', 'microsoft', 'github'] },
  },
}
export default meta
type Story = StoryObj<typeof OAuthProviderIcon>

export const Default: Story = {}

export const AllProviders: Story = {
  render: (args) => (
    <Stack direction="row" gap={2}>
      {(['google', 'apple', 'microsoft', 'github'] as const).map((p) => (
        <OAuthProviderIcon key={p} {...args} provider={p} />
      ))}
    </Stack>
  ),
}
