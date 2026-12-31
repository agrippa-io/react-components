import type { Meta, StoryObj } from '@storybook/react-vite'

import { TabBar } from './TabBar'

const meta: Meta<typeof TabBar> = {
  title: 'Molecules/TabBar',
  component: TabBar,
  args: {
    value: 'a',
    onChange: () => {},
    tabs: [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
      { value: 'c', label: 'Gamma', disabled: true, disabledReason: 'Needs a plan' },
    ],
  },
}
export default meta

export const Default: StoryObj<typeof TabBar> = {}
