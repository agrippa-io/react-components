import React from 'react'
import { render, screen, within } from '@testing-library/react'

import {
  UsageChart,
  formatUsageBucket,
  niceAxisMax,
  seriesLabel,
  type UsageChartSeries,
} from './UsageChart'

const days = ['2026-12-03T00:00:00.000Z', '2026-12-04T00:00:00.000Z', '2026-12-05T00:00:00.000Z']
const s = (
  key: string | null,
  values: number[],
  extra: Partial<UsageChartSeries> = {},
): UsageChartSeries => ({
  key,
  points: days.map((start, i) => ({ start, value: String(values[i]) })),
  ...extra,
})

describe('UsageChart helpers', () => {
  it('labels buckets in UTC per granularity', () => {
    expect(formatUsageBucket('2026-12-05T14:00:00.000Z', 'hour')).toBe('14:00')
    expect(formatUsageBucket('2026-12-05T00:00:00.000Z', 'day')).toBe('Dec 5')
    expect(formatUsageBucket('2026-12-01T00:00:00.000Z', 'month')).toBe('Dec 2026')
  })

  it('picks a nice axis top', () => {
    expect(niceAxisMax(0)).toBe(4)
    expect(niceAxisMax(7)).toBe(8)
    expect(niceAxisMax(950)).toBe(1000)
    expect(niceAxisMax(1100)).toBe(1200)
    expect(niceAxisMax(90)).toBe(100)
  })

  it('labels series', () => {
    expect(seriesLabel({ key: null, points: [] }, false)).toBe('Total')
    expect(seriesLabel({ key: null, points: [] }, true)).toBe('Unattributed')
    expect(seriesLabel({ key: null, other: true, points: [] }, true)).toBe('Other')
    expect(seriesLabel({ key: 'client_cli', points: [] }, true)).toBe('client_cli')
    expect(seriesLabel({ key: 'u1', label: 'Ada', points: [] }, true)).toBe('Ada')
  })
})

describe('UsageChart', () => {
  it('stacks one area per series with a legend of totals', () => {
    const { container } = render(
      <UsageChart
        title="API requests"
        unit="requests"
        series={[
          s('client_portal', [100, 200, 300]),
          s('client_cli', [50, 50, 50]),
          s(null, [10, 20, 30], { other: true }),
        ]}
      />,
    )
    expect(
      screen.getByRole('img', { name: 'API requests: 3 days, peak 380 requests' }),
    ).toBeInTheDocument()
    expect(container.querySelectorAll('[data-testid="usage-chart-layers"] path')).toHaveLength(3)
    const legend = within(screen.getByRole('list', { name: 'Legend' }))
    expect(legend.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'client_portal 600',
      'client_cli 150',
      'Other 60',
    ])
    const other = container.querySelector('path[data-series="Other"]')
    expect(other).toHaveAttribute('fill', '#9ca3af')
    const tips = [...container.querySelectorAll('[data-testid="usage-chart-hover"] title')].map(
      (t) => t.textContent,
    )
    expect(tips[2]).toBe('Dec 5: 380 requests\nclient_portal: 300\nclient_cli: 50\nOther: 30')
    expect(screen.getByText('Dec 3')).toBeInTheDocument()
  })

  it('draws stacked bars, skipping empty segments', () => {
    const { container } = render(
      <UsageChart variant="bar" series={[s(null, [5, 0, 8])]} colors={['#000']} />,
    )
    const rects = container.querySelectorAll('[data-testid="usage-chart-layers"] rect')
    expect(rects).toHaveLength(2)
    expect(container.querySelector('[data-series="Total"]')).toHaveAttribute('fill', '#000')
    const tips = [...container.querySelectorAll('[data-testid="usage-chart-hover"] title')].map(
      (t) => t.textContent,
    )
    expect(tips[0]).toBe('Dec 3: 5')
  })

  it('thins x labels on long ranges and uses custom formatters', () => {
    const starts = Array.from(
      { length: 24 },
      (_, h) => `2026-12-05T${String(h).padStart(2, '0')}:00:00.000Z`,
    )
    const series = [{ key: null, points: starts.map((start) => ({ start, value: 1 })) }]
    render(
      <UsageChart
        series={series}
        granularity="hour"
        formatBucket={(start) => `h${new Date(start).getUTCHours()}`}
        formatValue={(v) => `${v}!`}
      />,
    )
    expect(screen.getByText('h0')).toBeInTheDocument()
    expect(screen.getByText('h4')).toBeInTheDocument()
    expect(screen.queryByText('h1')).not.toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Usage over time: 24 hours, peak 1!' }),
    ).toBeInTheDocument()
  })

  it('shows the empty state when nothing was recorded, or there are no buckets', () => {
    const { rerender } = render(<UsageChart series={[s(null, [0, 0, 0])]} />)
    expect(
      screen.getByRole('img', { name: 'Usage over time: No usage in this range' }),
    ).toHaveTextContent('No usage in this range')
    rerender(<UsageChart series={[]} emptyMessage={<b>Nothing yet</b>} />)
    expect(screen.getByRole('img', { name: 'Usage over time: no usage' })).toHaveTextContent(
      'Nothing yet',
    )
  })

  it('shows a skeleton while loading', () => {
    render(<UsageChart series={[]} loading title="Tokens" />)
    expect(screen.getByLabelText('Tokens: loading')).toHaveAttribute('aria-busy', 'true')
  })

  it('shows the empty message when there are no series', () => {
    render(<UsageChart series={[]} />)

    expect(screen.getByText('No usage in this range')).toBeInTheDocument()
  })

  it('counts a series that is missing a bucket as zero in the tooltip', () => {
    const short: UsageChartSeries = { key: 'b', points: [{ start: days[0], value: '5' }] }
    const { container } = render(<UsageChart series={[s('a', [1, 2, 3]), short]} />)

    expect(container.innerHTML).toContain('b: 0')
  })
})
