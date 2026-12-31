import type { Meta, StoryObj } from '@storybook/react-vite'

import { SimpleTable } from './SimpleTable'

interface Run {
  id: string
  name: string
  status: string
}

const meta: Meta<typeof SimpleTable<Run>> = {
  title: 'Organisms/Generic/SimpleTable',
  component: SimpleTable<Run>,
  args: {
    columns: [
      { key: 'name', header: 'Name' },
      { key: 'status', header: 'Status', align: 'right' },
    ],
    rows: [
      { id: 'r1', name: 'Build', status: 'passed' },
      { id: 'r2', name: 'Deploy', status: 'failed' },
    ],
    getRowId: (r: Run) => r.id,
  },
}
export default meta
type Story = StoryObj<typeof SimpleTable<Run>>

export const Default: Story = {}
export const Dense: Story = { args: { dense: true } }
export const Empty: Story = { args: { rows: [] } }
