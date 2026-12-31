import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { Stack } from '@mui/material'

import { CloseIcon, MenuIcon, SearchIcon } from './icons'

const meta: Meta<typeof SearchIcon> = {
  title: 'Atoms/Icons',
  component: SearchIcon,
}
export default meta
type Story = StoryObj<typeof SearchIcon>

export const Default: Story = {}

export const AllIcons: Story = {
  render: () => (
    <Stack direction="row" gap={2}>
      <CloseIcon />
      <MenuIcon />
      <SearchIcon />
      <SearchIcon size={32} />
    </Stack>
  ),
}
