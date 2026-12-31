import type { Meta, StoryObj } from '@storybook/react-vite'

import { FilterBar } from './FilterBar'

const meta: Meta<typeof FilterBar> = {
  title: 'Molecules/FilterBar',
  component: FilterBar,
  args: {
    filters: [
      { key: 'q', label: 'Search' },
      { key: 'status', label: 'Status', options: [{ value: 'open', label: 'Open' }] },
    ],
    values: { status: 'open' },
    onChange: () => {},
  },
}
export default meta

export const Default: StoryObj<typeof FilterBar> = {}
