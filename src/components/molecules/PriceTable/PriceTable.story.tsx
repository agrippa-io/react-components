import React, { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { PriceTable, type PriceTableRow } from './PriceTable'

const rows: PriceTableRow[] = [
  { id: 'team', label: 'Team, per month', currentCents: 2900, draftCents: 2900 },
  {
    id: 'business',
    label: 'Business, per month',
    currentCents: 9900,
    draftCents: 11900,
    detail: '25 repositories included',
  },
  { id: 'seat', label: 'Extra seat, per month', currentCents: 1000, draftCents: 1000 },
  { id: 'slot', label: 'Session slot, per month', currentCents: null, draftCents: 3000 },
]

const meta: Meta<typeof PriceTable> = {
  title: 'Molecules/PriceTable',
  component: PriceTable,
  args: { rows, currency: 'USD', locale: 'en-US' },
}
export default meta

type Story = StoryObj<typeof PriceTable>

export const Default: Story = {
  render: (args) => {
    const [state, setState] = useState(args.rows)
    return (
      <PriceTable
        {...args}
        rows={state}
        onChange={(id, cents) =>
          setState((rs) => rs.map((r) => (r.id === id ? { ...r, draftCents: cents } : r)))
        }
      />
    )
  },
}
export const ReadOnly: Story = { args: { readOnly: true } }
export const Disabled: Story = { args: { disabled: true } }
export const WithError: Story = {
  args: {
    rows: rows.map((r) => (r.id === 'business' ? { ...r, error: 'Lower than Team' } : r)),
  },
}
