import React from 'react'
import { Button } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { Card } from './Card'

const meta: Meta<typeof Card> = {
  title: 'Molecules/Card',
  component: Card,
  args: { title: 'Grafana', description: 'Dashboards', children: 'Body text' },
}
export default meta

type Story = StoryObj<typeof Card>

export const Default: Story = {}
export const Elevated: Story = { args: { variant: 'elevation' } }
export const WithActions: Story = { args: { actions: <Button size="small">Open</Button> } }
