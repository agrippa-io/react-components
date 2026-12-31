import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { PageHeader } from '../../molecules/PageHeader'
import { TabbedPageTemplate } from './TabbedPageTemplate'

const Box = ({ children }: { children: string }) => (
  <div style={{ border: '1px dashed currentColor', padding: 16, borderRadius: 4 }}>{children}</div>
)

const meta: Meta<typeof TabbedPageTemplate> = {
  title: 'Templates/Generic/TabbedPageTemplate',
  component: TabbedPageTemplate,
}
export default meta

type Story = StoryObj<typeof TabbedPageTemplate>

export const Default: Story = {
  args: {
    header: <PageHeader title="Title" />,
    tabs: [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
    ],
    value: 'a',
    onChange: () => {},
    children: <Box>Tab body</Box>,
  },
}
