import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Table, TableBody } from '@mui/material'

import { KeyValue } from '../KeyValue'

const meta: Meta<typeof KeyValue> = {
  title: 'Atoms/KeyValue',
  component: KeyValue,
  args: { label: 'Default branch', children: 'develop' },
  decorators: [
    (Story) => (
      <Table size="small">
        <TableBody>
          <Story />
        </TableBody>
      </Table>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof KeyValue>

export const Default: Story = {}
export const NarrowLabel: Story = { args: { labelWidth: '20%' } }
