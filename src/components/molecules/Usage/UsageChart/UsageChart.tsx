import React from 'react'
import { Box, Skeleton, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'

import { formatQuantity, toQuantity, type Quantity } from '../usage.utils'

export type UsageGranularity = 'hour' | 'day' | 'month'

export interface UsageChartPoint {
  /** The bucket's start (ISO 8601, UTC). */
  start: string
  value: Quantity
}

/** One group's series, as `GET /usage/v1/series` answers it. */
export interface UsageChartSeries {
  /** The group (user, application, product or attribute value); null for the total or for records without it. */
  key: string | null
  /** What the legend shows; defaults to the key, `Other`, `Total` or `Unattributed`. */
  label?: string
  /** The groups outside the top N, folded together. */
  other?: boolean
  points: UsageChartPoint[]
}

export interface UsageChartProps {
  /** Stacked bottom to top in this order; every series has the same buckets. */
  series: UsageChartSeries[]
  granularity?: UsageGranularity
  unit?: string
  variant?: 'area' | 'bar'
  /** The chart's accessible name. */
  title?: string
  height?: number
  loading?: boolean
  /** Shown when there are no buckets or every value is 0. */
  emptyMessage?: React.ReactNode
  /** One colour per series, in order; `other` series are grey. */
  colors?: string[]
  /** Label for a bucket on the x axis and in the tooltip. */
  formatBucket?: (start: string, granularity: UsageGranularity) => string
  formatValue?: (value: number) => string
  sx?: SxProps<Theme>
}

/** A categorical palette distinguishable in light and dark themes. */
export const USAGE_CHART_COLORS = [
  '#2563eb',
  '#0d9488',
  '#d97706',
  '#9333ea',
  '#db2777',
  '#65a30d',
  '#0891b2',
  '#dc2626',
]
const OTHER_COLOR = '#9ca3af'

const WIDTH = 640
const MARGIN = { top: 8, right: 8, bottom: 24, left: 48 }
const Y_TICKS = 4

/** UTC labels: `14:00`, `Dec 5`, `Dec 2026`. */
export const formatUsageBucket = (start: string, granularity: UsageGranularity): string => {
  const d = new Date(start)
  if (granularity === 'hour') return `${String(d.getUTCHours()).padStart(2, '0')}:00`
  if (granularity === 'month')
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
}

/** The smallest "nice" axis top (a tick of 1, 1.5, 2, 2.5, 3, 4, 5, 6 or 8 × 10ⁿ) at or above `max`. */
export const niceAxisMax = (max: number, ticks = Y_TICKS): number => {
  if (max <= 0) return ticks
  const raw = max / ticks
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
    .map((m) => m * power)
    .find((s) => s >= raw) as number
  return step * ticks
}

/** The legend label of a series. */
export const seriesLabel = (s: UsageChartSeries, grouped: boolean): string =>
  s.label ?? (s.other ? 'Other' : (s.key ?? (grouped ? 'Unattributed' : 'Total')))

/**
 * Usage over time, one stacked layer per group (usage-metering-1 7.2): areas
 * or bars, a y axis in the meter's unit, a legend with each group's total, and
 * a tooltip per bucket. Plain SVG, so it adds no chart dependency.
 */
export const UsageChart = ({
  series,
  granularity = 'day',
  unit,
  variant = 'area',
  title = 'Usage over time',
  height = 240,
  loading = false,
  emptyMessage = 'No usage in this range',
  colors = USAGE_CHART_COLORS,
  formatBucket = formatUsageBucket,
  formatValue = (v) => formatQuantity(v),
  sx,
}: UsageChartProps) => {
  if (loading) {
    return (
      <Box sx={sx} aria-busy="true" aria-label={`${title}: loading`}>
        <Skeleton variant="rounded" height={height} />
      </Box>
    )
  }

  const buckets = series[0]?.points.map((p) => p.start) ?? []
  const values = series.map((s) => s.points.map((p) => toQuantity(p.value)))
  const totals = buckets.map((_, b) => values.reduce((n, v) => n + (v[b] ?? 0), 0))
  const peak = Math.max(0, ...totals)

  if (buckets.length === 0 || peak === 0) {
    return (
      <Box
        sx={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          ...sx,
        }}
        role="img"
        aria-label={`${title}: ${typeof emptyMessage === 'string' ? emptyMessage : 'no usage'}`}
      >
        <Typography variant="body2" color="text.secondary">
          {emptyMessage}
        </Typography>
      </Box>
    )
  }

  const grouped = series.length > 1
  let palette = 0
  const fills = series.map((s) => (s.other ? OTHER_COLOR : colors[palette++ % colors.length]))
  const labels = series.map((s) => seriesLabel(s, grouped))

  const top = niceAxisMax(peak)
  const innerW = WIDTH - MARGIN.left - MARGIN.right
  const innerH = height - MARGIN.top - MARGIN.bottom
  const band = innerW / buckets.length
  const y = (v: number) => MARGIN.top + innerH - (v / top) * innerH
  const xCenter = (b: number) => MARGIN.left + band * b + band / 2

  // Cumulative stack: lower[s][b] .. upper[s][b].
  const upper: number[][] = []
  values.forEach((v, s) => upper.push(v.map((n, b) => n + (s > 0 ? upper[s - 1][b] : 0))))
  const lower = (s: number, b: number) => (s > 0 ? upper[s - 1][b] : 0)

  const labelEvery = Math.max(1, Math.ceil(buckets.length / 6))
  const unitText = unit ? ` ${unit}` : ''
  const tooltip = (b: number) =>
    [
      `${formatBucket(buckets[b], granularity)}: ${formatValue(totals[b])}${unitText}`,
      ...(grouped ? series.map((_, s) => `${labels[s]}: ${formatValue(values[s][b] ?? 0)}`) : []),
    ].join('\n')

  return (
    <Box sx={sx}>
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        width="100%"
        role="img"
        aria-label={`${title}: ${buckets.length} ${granularity}s, peak ${formatValue(peak)}${unitText}`}
        style={{ display: 'block', overflow: 'visible' }}
      >
        <title>{title}</title>
        <g data-testid="usage-chart-grid">
          {Array.from({ length: Y_TICKS + 1 }, (_, i) => {
            const v = (top / Y_TICKS) * i
            return (
              <g key={i}>
                <line
                  x1={MARGIN.left}
                  x2={WIDTH - MARGIN.right}
                  y1={y(v)}
                  y2={y(v)}
                  stroke="currentColor"
                  strokeOpacity={i === 0 ? 0.4 : 0.12}
                />
                <text
                  x={MARGIN.left - 6}
                  y={y(v)}
                  dy="0.32em"
                  textAnchor="end"
                  fontSize={11}
                  fill="currentColor"
                  fillOpacity={0.7}
                >
                  {formatValue(v)}
                </text>
              </g>
            )
          })}
        </g>
        <g data-testid="usage-chart-layers">
          {series.map((s, si) =>
            variant === 'bar' ? (
              <g key={si} fill={fills[si]} data-series={labels[si]}>
                {buckets.map((_, b) => {
                  const h = y(lower(si, b)) - y(upper[si][b])
                  return h > 0 ? (
                    <rect
                      key={b}
                      x={xCenter(b) - band * 0.35}
                      width={band * 0.7}
                      y={y(upper[si][b])}
                      height={h}
                    />
                  ) : null
                })}
              </g>
            ) : (
              <path
                key={si}
                data-series={labels[si]}
                fill={fills[si]}
                fillOpacity={0.85}
                stroke={fills[si]}
                d={`M${buckets.map((_, b) => `${xCenter(b)},${y(upper[si][b])}`).join('L')}L${buckets
                  .map(
                    (_, b) =>
                      `${xCenter(buckets.length - 1 - b)},${y(lower(si, buckets.length - 1 - b))}`,
                  )
                  .join('L')}Z`}
              />
            ),
          )}
        </g>
        <g>
          {buckets.map((start, b) =>
            b % labelEvery === 0 ? (
              <text
                key={start}
                x={xCenter(b)}
                y={height - 6}
                textAnchor="middle"
                fontSize={11}
                fill="currentColor"
                fillOpacity={0.7}
              >
                {formatBucket(start, granularity)}
              </text>
            ) : null,
          )}
        </g>
        <g data-testid="usage-chart-hover">
          {buckets.map((start, b) => (
            <rect
              key={start}
              x={MARGIN.left + band * b}
              y={MARGIN.top}
              width={band}
              height={innerH}
              fill="transparent"
            >
              <title>{tooltip(b)}</title>
            </rect>
          ))}
        </g>
      </svg>
      <Box
        component="ul"
        sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, listStyle: 'none', p: 0, m: 0, mt: 1 }}
        aria-label="Legend"
      >
        {series.map((s, si) => (
          <Box
            component="li"
            key={`${s.key}-${si}`}
            sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
          >
            <Box
              component="span"
              sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: fills[si], flexShrink: 0 }}
            />
            <Typography variant="caption">
              {labels[si]}{' '}
              <Box component="span" sx={{ color: 'text.secondary' }}>
                {formatValue(values[si].reduce((n, v) => n + v, 0))}
              </Box>
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
