import React from 'react'

import { Button } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { StatusPill } from '../../atoms/StatusPill'
import { PageHeader } from './PageHeader'

const meta: Meta<typeof PageHeader> = {
  title: 'Molecules/PageHeader',
  component: PageHeader,
}
export default meta

type Story = StoryObj<typeof PageHeader>

export const Eyebrow: Story = {
  args: {
    eyebrow: 'Epic report · design-system-1',
    title: 'Molecules',
    description: 'Eight steps in parallel',
  },
}

export const Breadcrumbs: Story = {
  args: {
    breadcrumbs: [
      { label: 'Epics', href: '/epics' },
      { label: 'design-system-1', href: '/epics/ds' },
      { label: 'Molecules' },
    ],
    title: 'Molecules',
  },
}

export const Full: Story = {
  args: {
    eyebrow: 'Epic report',
    title: 'Molecules',
    live: true,
    status: <StatusPill status="running" />,
    description: 'Updated a moment ago',
    actions: <Button variant="contained">Refresh</Button>,
  },
}

export const Still: Story = { args: { title: 'Paused run', live: false, liveLabel: 'Paused' } }
