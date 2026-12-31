import React, { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@mui/material'

import { DataTable, type DataTableProps } from './DataTable'

interface Org {
  id: string
  name: string
  plan: string
}

const rows: Org[] = [
  { id: 'o1', name: 'Acme', plan: 'Pro' },
  { id: 'o2', name: 'Globex', plan: 'Free' },
  { id: 'o3', name: 'Initech', plan: 'Team' },
]

const args: DataTableProps<Org> = {
  columns: [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'plan', header: 'Plan', sortable: true },
  ],
  rows,
  getRowId: (r) => r.id,
  total: 3,
  page: 1,
  pageSize: 10,
  onPageChange: () => {},
  onPageSizeChange: () => {},
  onSearchChange: () => {},
  sort: 'name',
  order: 'asc',
  onSortChange: () => {},
  toolbar: <Button variant="contained">New</Button>,
  rowActions: () => <Button size="small">Edit</Button>,
}

const meta: Meta<typeof DataTable<Org>> = {
  title: 'Organisms/Generic/DataTable',
  component: DataTable<Org>,
  args,
}
export default meta
type Story = StoryObj<typeof DataTable<Org>>

export const Default: Story = {}
export const Loading: Story = { args: { loading: true } }
export const Empty: Story = {
  args: { rows: [], total: 0, emptyDescription: 'Create the first organisation.' },
}
export const Error: Story = { args: { error: true, onRetry: () => {} } }
export const LongContent: Story = {
  args: {
    rows: [{ id: 'o9', name: 'A very long organisation name '.repeat(8), plan: 'Enterprise' }],
    total: 1,
  },
}
export const Selectable: Story = {
  render: (a: DataTableProps<Org>) => {
    const [ids, setIds] = useState(new Set(['o1']))
    const toggle = (id: string) => {
      const next = new Set(ids)
      if (!next.delete(id)) next.add(id)
      setIds(next)
    }
    return (
      <DataTable
        {...a}
        selectedIds={ids}
        onToggleRow={toggle}
        onToggleAllRows={(all) => setIds(new Set(all))}
        bulkActions={<Button size="small">Delete</Button>}
      />
    )
  },
}
