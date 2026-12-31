import type { Meta, StoryObj } from '@storybook/react-vite'

import { KeyValueList } from './KeyValueList'

const meta: Meta<typeof KeyValueList> = {
  title: 'Molecules/KeyValueList',
  component: KeyValueList,
  args: {
    items: [
      { label: 'Owner', value: 'platform' },
      { label: 'Port', value: 4503 },
      { label: 'Note', value: '' },
    ],
  },
}
export default meta

type Story = StoryObj<typeof KeyValueList>

export const Default: Story = {}
export const NarrowLabels: Story = { args: { labelWidth: 80 } }
