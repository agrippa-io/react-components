import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { PageHeader } from '../../molecules/PageHeader'
import { ListPageTemplate } from './ListPageTemplate'

const Box = ({ children }: { children: string }) => (
  <div style={{ border: '1px dashed currentColor', padding: 16, borderRadius: 4 }}>{children}</div>
)

const meta: Meta<typeof ListPageTemplate> = {
  title: 'Templates/Generic/ListPageTemplate',
  component: ListPageTemplate,
}
export default meta

type Story = StoryObj<typeof ListPageTemplate>

export const Default: Story = {
  args: {
    header: <PageHeader title="Title" />,
    filters: <Box>Filters</Box>,
    children: <Box>Table</Box>,
  },
}
