import type { Meta, StoryObj } from '@storybook/react-vite'

import { UsageChart, type UsageChartSeries, type UsageGranularity } from '../UsageChart'

const NOW = Date.UTC(2026, 11, 5, 12)
const HOUR = 3_600_000

/** The bucket starts `GET /usage/v1/series` answers by default: 24 hours, 30 days or 12 months. */
const buckets = (granularity: UsageGranularity): string[] => {
  const now = new Date(NOW)
  const count = { hour: 24, day: 30, month: 12 }[granularity]
  return Array.from({ length: count }, (_, i) => {
    const back = count - 1 - i
    if (granularity === 'month')
      return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1)).toISOString()
    if (granularity === 'day')
      return new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - back),
      ).toISOString()
    return new Date(Math.floor(NOW / HOUR) * HOUR - back * HOUR).toISOString()
  })
}

/** Deterministic, gently varying series: one per group, largest first. */
const series = (
  granularity: UsageGranularity,
  groups: { key: string | null; label?: string; other?: boolean }[],
  scale: number,
): UsageChartSeries[] =>
  groups.map((g, gi) => ({
    ...g,
    points: buckets(granularity).map((start, b) => ({
      start,
      value: String(
        Math.round(
          ((scale * (groups.length - gi)) / groups.length) *
            (1 + (((b * 7 + gi * 3) % 5) - 2) / 10),
        ),
      ),
    })),
  }))

const meta: Meta<typeof UsageChart> = {
  title: 'Components / molecules / Usage / UsageChart',
  component: UsageChart,
  args: { title: 'API requests', unit: 'requests', granularity: 'day' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['area', 'bar'] },
    granularity: { control: 'inline-radio', options: ['hour', 'day', 'month'] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 720 }}>
        <Story />
      </div>
    ),
  ],
}
export default meta

type Story = StoryObj<typeof UsageChart>

export const Total: Story = { args: { series: series('day', [{ key: null }], 14_000) } }

export const ByApplication: Story = {
  args: {
    series: series(
      'day',
      [
        { key: 'client_portal', label: 'Portal' },
        { key: 'client_cli', label: 'CLI' },
        { key: 'key_ci_runner', label: 'CI runner (API key)' },
        { key: null },
      ],
      14_000,
    ),
  },
}

export const TopUsersWithOther: Story = {
  args: {
    title: 'Input tokens by user',
    unit: 'tokens',
    series: series(
      'day',
      [
        { key: 'u1', label: 'ada@acme.io' },
        { key: 'u2', label: 'grace@acme.io' },
        { key: 'u3', label: 'linus@acme.io' },
        { key: null, other: true },
      ],
      180_000,
    ),
  },
}

export const HourlyBars: Story = {
  args: {
    variant: 'bar',
    granularity: 'hour',
    series: series(
      'hour',
      [
        { key: 'tokens.input', label: 'Input' },
        { key: 'tokens.output', label: 'Output' },
      ],
      9_000,
    ),
    title: 'Tokens in the last 24 hours',
    unit: 'tokens',
  },
}

export const Monthly: Story = {
  args: { granularity: 'month', series: series('month', [{ key: null }], 400_000) },
}

export const Empty: Story = {
  args: { series: [{ key: null, points: buckets('day').map((start) => ({ start, value: '0' })) }] },
}

export const Loading: Story = { args: { series: [], loading: true } }
