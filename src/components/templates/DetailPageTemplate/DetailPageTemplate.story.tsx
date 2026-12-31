import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { PageHeader } from '../../molecules/PageHeader'
import { DetailPageTemplate } from './DetailPageTemplate'

const Box = ({ children }: { children: string }) => (
  <div style={{ border: '1px dashed currentColor', padding: 16, borderRadius: 4 }}>{children}</div>
)

const meta: Meta<typeof DetailPageTemplate> = {
  title: 'Templates/Generic/DetailPageTemplate',
  component: DetailPageTemplate,
}
export default meta

type Story = StoryObj<typeof DetailPageTemplate>

export const Default: Story = {
  args: {
    header: <PageHeader title="Title" />,
    top: <Box>Full-width slot</Box>,
    main: <Box>Main (2)</Box>,
    aside: <Box>Aside (1)</Box>,
    bottom: <Box>Full-width slot</Box>,
  },
}
