import type { Meta, StoryObj } from '@storybook/react-vite'

import { LinkList } from './LinkList'

const meta: Meta<typeof LinkList> = {
  title: 'Molecules/LinkList',
  component: LinkList,
  args: {
    links: [
      {
        label: 'react-components#147',
        url: 'https://github.com/agrippa-io/react-components/pull/147',
        state: 'merged',
      },
      { label: 'Docs', url: 'https://example.com/docs' },
    ],
  },
}
export default meta

type Story = StoryObj<typeof LinkList>

export const Default: Story = {}
export const Single: Story = {
  args: { links: [{ label: 'Docs', url: 'https://example.com/docs' }] },
}
