import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { PageHeader } from '../../molecules/PageHeader'
import { DashboardTemplate } from './DashboardTemplate'

const Box = ({ children }: { children: string }) => (
  <div style={{ border: '1px dashed currentColor', padding: 16, borderRadius: 4 }}>{children}</div>
)

const meta: Meta<typeof DashboardTemplate> = {
  title: 'Templates/Generic/DashboardTemplate',
  component: DashboardTemplate,
}
export default meta

type Story = StoryObj<typeof DashboardTemplate>

export const Default: Story = {
  args: {
    header: <PageHeader title="Title" />,
    children: [1, 2, 3, 4, 5].map((i) => <Box key={i}>{`Panel ${i}`}</Box>),
  },
}
