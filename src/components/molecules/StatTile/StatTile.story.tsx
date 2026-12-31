import type { Meta, StoryObj } from '@storybook/react-vite'

import { StatTile } from './StatTile'

const meta: Meta<typeof StatTile> = {
  title: 'Molecules/StatTile',
  component: StatTile,
  args: { label: 'Open connections', value: '1,204' },
}
export default meta

type Story = StoryObj<typeof StatTile>

export const Default: Story = {}
export const WithDetail: Story = { args: { detail: 'on 3 instances' } }
