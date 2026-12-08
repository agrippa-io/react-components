import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '@mui/material'

import { UsageTile } from '../UsageTile'

const meta: Meta<typeof UsageTile> = {
  title: 'Components / molecules / Usage / UsageTile',
  component: UsageTile,
  args: {
    label: 'API requests',
    unit: 'requests',
    caption: 'This month',
    source: 'Plan',
    limitKind: 'hard',
  },
  argTypes: {
    status: { control: 'select', options: [undefined, 'ok', 'warning', 'exceeded', 'unlimited'] },
    limitKind: { control: 'inline-radio', options: ['soft', 'hard'] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof UsageTile>

export const WithinLimit: Story = { args: { value: '420000', limit: '1000000' } }

export const NearLimit: Story = {
  args: {
    label: 'Input tokens',
    unit: 'tokens',
    value: '8600000',
    limit: '10000000',
    source: 'Override',
  },
}

export const OverLimit: Story = {
  args: { label: 'Output tokens', unit: 'tokens', value: '2140000', limit: '2000000' },
}

export const NoQuota: Story = {
  args: { label: 'Realtime messages', unit: 'messages', value: '61000', limit: null },
}

export const Loading: Story = { args: { value: 0, limit: 1, loading: true } }

export const Failed: Story = {
  args: { value: 0, error: 'Usage could not be read. Retry in a moment.' },
}

export const Clickable: Story = {
  args: { value: '420000', limit: '1000000', onClick: () => undefined },
}

/** A row of tiles, as on the org usage dashboard: one per meter, each state. */
export const DashboardRow: Story = {
  render: () => (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: 2,
        width: 1040,
      }}
    >
      <UsageTile
        label="API requests"
        unit="requests"
        value="420000"
        limit="1000000"
        source="Plan"
        caption="This month"
      />
      <UsageTile
        label="Input tokens"
        unit="tokens"
        value="8600000"
        limit="10000000"
        source="Override"
        caption="This month"
      />
      <UsageTile
        label="Output tokens"
        unit="tokens"
        value="2140000"
        limit="2000000"
        source="Plan"
        limitKind="hard"
        caption="This month"
      />
      <UsageTile label="Realtime messages" unit="messages" value="61000" caption="This month" />
    </Box>
  ),
  decorators: [],
}
