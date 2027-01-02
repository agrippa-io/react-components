import type { Meta, StoryObj } from '@storybook/react-vite'

import { PriceChange } from './PriceChange'

const meta: Meta<typeof PriceChange> = {
  title: 'Molecules/PriceChange',
  component: PriceChange,
  args: {
    beforeCents: 2900,
    afterCents: 3900,
    currency: 'USD',
    locale: 'en-US',
    period: '/ month',
  },
}
export default meta

type Story = StoryObj<typeof PriceChange>

export const Default: Story = {}
export const Decrease: Story = { args: { afterCents: 1900 } }
export const Unchanged: Story = { args: { afterCents: 2900 } }
export const NewPrice: Story = { args: { beforeCents: null } }
