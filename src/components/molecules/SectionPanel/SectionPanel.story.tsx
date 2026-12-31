import React from 'react'
import { Button } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { SectionPanel } from './SectionPanel'

const meta: Meta<typeof SectionPanel> = {
  title: 'Molecules/SectionPanel',
  component: SectionPanel,
  args: { title: 'Acceptance criteria', children: 'Panel content' },
}
export default meta

type Story = StoryObj<typeof SectionPanel>

export const Default: Story = {}
export const WithAside: Story = { args: { aside: '3 of 4 met' } }
export const Dashboard: Story = {
  args: {
    variant: 'dashboard',
    title: 'Apps',
    subtitle: 'In this organisation',
    aside: <Button size="small">Switch</Button>,
  },
}
export const DashboardNoHeader: Story = { args: { variant: 'dashboard', title: undefined } }
