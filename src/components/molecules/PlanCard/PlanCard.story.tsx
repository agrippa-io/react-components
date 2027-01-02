import React from 'react'
import { Button } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { PlanCard } from './PlanCard'

const meta: Meta<typeof PlanCard> = {
  title: 'Molecules/PlanCard',
  component: PlanCard,
  args: {
    name: 'Business',
    description: 'For teams that ship every day.',
    priceCents: 9900,
    currency: 'USD',
    locale: 'en-US',
    period: '/ month',
    features: ['25 repositories included', 'Priority support'],
    action: <Button variant="contained">Choose Business</Button>,
  },
}
export default meta

type Story = StoryObj<typeof PlanCard>

export const Default: Story = {}
export const Highlighted: Story = { args: { highlighted: true } }
export const WithDeal: Story = {
  args: { deal: { label: '20% off', priceCents: 7920, detail: 'for the first 3 invoices' } },
}
export const Minimal: Story = {
  args: { description: undefined, features: undefined, action: undefined },
}
