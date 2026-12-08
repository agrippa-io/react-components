import type { Meta, StoryObj } from '@storybook/react-vite'

import { QuotaBar } from '../QuotaBar'

const meta: Meta<typeof QuotaBar> = {
  title: 'Components / molecules / Usage / QuotaBar',
  component: QuotaBar,
  args: { label: 'API requests this month', unit: 'request', limitKind: 'hard' },
  argTypes: {
    status: { control: 'select', options: [undefined, 'ok', 'warning', 'exceeded', 'unlimited'] },
    limitKind: { control: 'inline-radio', options: ['soft', 'hard'] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof QuotaBar>

export const WithinLimit: Story = { args: { used: '420000', limit: '1000000' } }

export const NearLimit: Story = { args: { used: '860000', limit: '1000000' } }

export const LimitReachedHard: Story = { args: { used: '1070000', limit: '1000000' } }

export const OverSoftLimit: Story = {
  args: { used: '1070000', limit: '1000000', limitKind: 'soft' },
}

export const NoLimit: Story = {
  args: { used: '61000', limit: null, label: 'Realtime messages', unit: 'message' },
}

export const ZeroLimit: Story = {
  args: { used: '12', limit: '0', label: 'Connection minutes (not in plan)', unit: 'minute' },
}

export const Compact: Story = {
  args: { used: '30000', limit: '50000', showLabel: false, showValues: false },
}
