import React, { useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import {
  Box,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
  type Theme,
} from '@mui/material'

import { Eyebrow } from '../../../components/atoms/Eyebrow'
import { formatDateTime, formatMinutes } from '../../format'
import { monoFont, mutedColor } from '../../molecules/shared'
import type { EstimateChartProps } from '../../types'
import { groupMarkers, headline, markerLabel, niceScale, overUnder, timeLabel } from './scale'
import { buildEstimateSeries, type StageMarker, type TimePoint } from './series'

/** The chart's colours, all from the theme's tokens. */
const chartColors = (t: Theme) => ({
  estimate: t.tokens.chart?.[0],
  actual: t.tokens.chart?.[1],
  muted: mutedColor(t),
  line: t.tokens.line?.default,
  fg: t.palette.text.primary,
  surface: t.tokens.surface?.panel,
  mono: monoFont(t),
})

const HEIGHT = 280
const M = { top: 40, right: 16, bottom: 28, left: 52 }
/** Room for the direct labels at the lines' right ends, when the chart is wide enough. */
const LABEL_ROOM = 104
const NARROW = 520

const markerText = (m: StageMarker) =>
  `${m.stage} ${m.title}: ${m.kind === 'start' ? 'started' : 'finished'} ${formatDateTime(new Date(m.at).toISOString())}`

function stepPath(
  points: TimePoint[],
  x: (at: number) => number,
  y: (m: number) => number,
  key: 'estimated' | 'actual',
): string {
  return points
    .map((p, i) =>
      i
        ? `H${x(p.at).toFixed(1)}V${y(p[key]).toFixed(1)}`
        : `M${x(p.at).toFixed(1)},${y(p[key]).toFixed(1)}`,
    )
    .join('')
}

/**
 * Estimate against actual time as two cumulative step lines (see
 * `buildEstimateSeries`), the total estimate as a dashed reference, and a
 * marker where each stage started (▶) and finished (✓). Hover for the values
 * at any moment; the table underneath has the same figures per stage.
 */
export function EstimateChart({
  stages,
  now,
  variant = 'epic',
  paceMinutes,
  paceName,
  className,
}: EstimateChartProps) {
  const t = useTheme()
  const c = chartColors(t)
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(720)
  const [hover, setHover] = useState<number | null>(null)
  const pace = Math.round(paceMinutes)
  const nowMs = Date.parse(now)
  const series = useMemo(() => buildEstimateSeries(stages, nowMs, pace), [stages, nowMs, pace])
  const plotted = series !== null
  // Follow the container's width; the box only exists once there is something to plot.
  useLayoutEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([e]) => {
      if (e!.contentRect.width) setWidth(Math.round(e!.contentRect.width))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [plotted])

  const heading = variant === 'stage' ? 'Estimate vs actual' : 'Estimate vs actual, by stage'
  if (!series) {
    return (
      <Paper
        component="section"
        aria-label={heading}
        data-ui="estimate-chart"
        className={className}
        sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}
      >
        <Eyebrow>{heading}</Eyebrow>
        <Typography variant="caption">
          Nothing has started yet. The chart fills in as steps start and finish.
        </Typography>
      </Paper>
    )
  }

  const narrow = width < NARROW
  const right = M.right + (narrow ? 0 : LABEL_ROOM)
  const plotW = Math.max(40, width - M.left - right)
  const plotH = HEIGHT - M.top - M.bottom
  const last = series.points.at(-1)!
  const { max: yMax, tick } = niceScale(Math.max(series.totalEstimate, last.estimated, last.actual))
  const span = series.end - series.start
  const x = (at: number) => M.left + ((at - series.start) / span) * plotW
  const y = (m: number) => M.top + plotH - (m / yMax) * plotH
  const yTicks = Array.from({ length: yMax / tick + 1 }, (_v, i) => i * tick)
  const xTicks = Array.from(
    { length: narrow ? 3 : 5 },
    (_v, i) => series.start + (span / (narrow ? 2 : 4)) * i,
  )
  const groups = groupMarkers(series.markers, x)

  // Direct labels at the right end, nudged apart when the lines finish close together.
  let estY = y(last.estimated)
  let actY = y(last.actual)
  if (Math.abs(estY - actY) < 14) {
    const mid = (estY + actY) / 2
    const up = last.actual >= last.estimated
    actY = mid + (up ? -7 : 7)
    estY = mid + (up ? 7 : -7)
  }

  const onMove = (e: MouseEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const at = series.start + ((e.clientX - rect.left) / rect.width) * span
    // The value at a moment is the last point at or before it.
    let i = 0
    while (i + 1 < series.points.length && series.points[i + 1]!.at <= at) i++
    setHover(i)
  }
  const hp = hover === null ? null : series.points[hover]!
  const summary = `${headline(series)}. Total estimate ${formatMinutes(series.totalEstimate)}.`

  return (
    <Paper
      component="section"
      aria-labelledby={`estimate-chart-${variant}`}
      data-ui="estimate-chart"
      className={className}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <Stack gap={0.5}>
        <Eyebrow>{heading}</Eyebrow>
        <Typography
          id={`estimate-chart-${variant}`}
          variant="h3"
          component="h2"
          sx={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {headline(series)}
        </Typography>
      </Stack>
      <Stack
        direction="row"
        gap={2}
        flexWrap="wrap"
        aria-hidden="true"
        sx={{ fontSize: 12, color: 'text.secondary' }}
      >
        <LegendLine color={c.estimate} label="Estimated (finished work)" />
        <LegendLine color={c.actual} label="Actual (finished work)" />
        <LegendLine color={c.muted} dashed label="Total estimate" />
        <span>▶ stage started</span>
        <span>✓ stage finished</span>
      </Stack>
      <Box
        ref={box}
        sx={{ position: 'relative', width: '100%' }}
        onMouseLeave={() => setHover(null)}
      >
        <svg
          role="img"
          aria-label={summary}
          width={width}
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          style={{ display: 'block', fontFamily: t.typography.fontFamily }}
        >
          {yTicks.map((v) => (
            <g key={v}>
              <line
                x1={M.left}
                x2={M.left + plotW}
                y1={y(v)}
                y2={y(v)}
                stroke={c.line}
                strokeWidth={1}
              />
              <text
                x={M.left - 8}
                y={y(v) + 4}
                fontSize={11}
                textAnchor="end"
                fill={c.muted}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {formatMinutes(Math.round(v))}
              </text>
            </g>
          ))}
          {xTicks.map((at, i) => (
            <text
              key={at}
              x={x(at)}
              y={HEIGHT - 8}
              fontSize={11}
              fill={c.muted}
              textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'}
            >
              {timeLabel(at, span)}
            </text>
          ))}
          {groups.map((g) => {
            const finishOnly = g.markers.every((m) => m.kind === 'finish')
            return (
              <g
                key={`${g.x}-${g.markers[0]!.stage}-${g.markers[0]!.kind}`}
                data-testid="stage-marker"
              >
                <title>{g.markers.map(markerText).join('\n')}</title>
                <line
                  x1={g.x}
                  x2={g.x}
                  y1={M.top - 4}
                  y2={M.top + plotH}
                  stroke={c.muted}
                  strokeOpacity={0.55}
                  strokeWidth={1}
                  strokeDasharray={finishOnly ? '3 3' : undefined}
                />
                <text
                  x={g.x}
                  y={g.row ? 26 : 12}
                  fontSize={11}
                  fill={c.fg}
                  textAnchor={
                    g.x > M.left + plotW - 30 ? 'end' : g.x < M.left + 30 ? 'start' : 'middle'
                  }
                >
                  {markerLabel(g)}
                </text>
              </g>
            )
          })}
          <g>
            <line
              x1={M.left}
              x2={M.left + plotW}
              y1={y(series.totalEstimate)}
              y2={y(series.totalEstimate)}
              stroke={c.muted}
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
            <text x={M.left + 4} y={y(series.totalEstimate) - 5} fontSize={11} fill={c.muted}>
              Total estimate {formatMinutes(series.totalEstimate)}
            </text>
          </g>
          <path
            d={stepPath(series.points, x, y, 'estimated')}
            fill="none"
            stroke={c.estimate}
            strokeWidth={2}
            strokeLinejoin="round"
            data-testid="line-estimated"
          />
          <path
            d={stepPath(series.points, x, y, 'actual')}
            fill="none"
            stroke={c.actual}
            strokeWidth={2}
            strokeLinejoin="round"
            data-testid="line-actual"
          />
          {!narrow && (
            <>
              <text x={M.left + plotW + 8} y={estY + 4} fontSize={11} fill={c.fg}>
                Est. {formatMinutes(last.estimated)}
              </text>
              <text x={M.left + plotW + 8} y={actY + 4} fontSize={11} fill={c.fg}>
                Actual {formatMinutes(last.actual)}
              </text>
            </>
          )}
          {hp && (
            <g pointerEvents="none">
              <line
                x1={x(hp.at)}
                x2={x(hp.at)}
                y1={M.top}
                y2={M.top + plotH}
                stroke={c.fg}
                strokeOpacity={0.35}
              />
              <circle
                cx={x(hp.at)}
                cy={y(hp.estimated)}
                r={4}
                fill={c.estimate}
                stroke={c.surface}
                strokeWidth={2}
              />
              <circle
                cx={x(hp.at)}
                cy={y(hp.actual)}
                r={4}
                fill={c.actual}
                stroke={c.surface}
                strokeWidth={2}
              />
            </g>
          )}
          <rect
            x={M.left}
            y={M.top}
            width={plotW}
            height={plotH}
            fill="transparent"
            onMouseMove={onMove}
            data-testid="chart-hit"
          />
        </svg>
        {hp && (
          <Box
            role="status"
            data-side={x(hp.at) > width / 2 ? 'left' : 'right'}
            sx={{
              position: 'absolute',
              top: M.top,
              pointerEvents: 'none',
              p: 1,
              borderRadius: 1,
              fontSize: 12,
              minWidth: 170,
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              boxShadow: 2,
              fontVariantNumeric: 'tabular-nums',
              ...(x(hp.at) > width / 2
                ? { right: width - x(hp.at) + 10 }
                : { left: x(hp.at) + 10 }),
            }}
          >
            <Typography variant="caption" component="div" color="text.secondary">
              {formatDateTime(new Date(hp.at).toISOString())}
            </Typography>
            <TipRow color={c.estimate} label="Estimated" value={formatMinutes(hp.estimated)} />
            <TipRow color={c.actual} label="Actual" value={formatMinutes(hp.actual)} />
            <Typography variant="caption" component="div">
              {overUnder(hp.estimated, hp.actual)}
            </Typography>
            {hp.finished.length > 0 && (
              <Typography variant="caption" component="div" color="text.secondary">
                Finished: {hp.finished.join(', ')}
              </Typography>
            )}
          </Box>
        )}
      </Box>
      <Typography variant="caption" color="text.secondary">
        Each line steps up when a step finishes: estimated by its estimate, actual to the time
        worked so far, with idle time (stopped at a usage limit, blocked, waiting) left out and work
        that ran in parallel counted once.
        {series.running > 0 &&
          ` ${series.running} ${series.running === 1 ? 'step is' : 'steps are'} under way and not counted yet.`}
        {series.defaulted > 0 &&
          ` ${series.defaulted} ${series.defaulted === 1 ? 'step has' : 'steps have'} no estimate and ${series.defaulted === 1 ? 'counts' : 'count'} at the planning pace of ${formatMinutes(pace)} per step (${paceName}).`}
      </Typography>
      <Box
        component="details"
        sx={{ '& summary': { cursor: 'pointer', fontSize: 13, color: 'text.secondary' } }}
      >
        <summary>Show as table</summary>
        <Table size="small" aria-label="Estimate against actual time per stage" sx={{ mt: 1 }}>
          <TableHead>
            <TableRow>
              <TableCell>Stage</TableCell>
              <TableCell>Started</TableCell>
              <TableCell>Finished</TableCell>
              <TableCell align="right">Estimate</TableCell>
              <TableCell align="right">Est. of finished work</TableCell>
              <TableCell align="right">Actual</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {series.stages.map((s) => (
              <TableRow key={s.key}>
                <TableCell>
                  <Box component="span" sx={{ fontFamily: c.mono }}>
                    {s.key}
                  </Box>{' '}
                  {s.title}
                </TableCell>
                <TableCell>{s.startedAt ? formatDateTime(s.startedAt) : '—'}</TableCell>
                <TableCell>{s.finishedAt ? formatDateTime(s.finishedAt) : '—'}</TableCell>
                <TableCell align="right">{formatMinutes(s.estimateMinutes)}</TableCell>
                <TableCell align="right">{formatMinutes(s.finishedEstimateMinutes)}</TableCell>
                <TableCell align="right">{formatMinutes(s.actualMinutes)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Paper>
  )
}

function LegendLine({
  color,
  label,
  dashed = false,
}: {
  color: string | undefined
  label: string
  dashed?: boolean
}) {
  return (
    <Stack direction="row" alignItems="center" gap={0.75} component="span">
      <svg width={22} height={8}>
        <line
          x1={0}
          x2={22}
          y1={4}
          y2={4}
          stroke={color}
          strokeWidth={2}
          strokeDasharray={dashed ? '5 3' : undefined}
        />
      </svg>
      {label}
    </Stack>
  )
}

function TipRow({
  color,
  label,
  value,
}: {
  color: string | undefined
  label: string
  value: string
}) {
  return (
    <Stack direction="row" alignItems="center" gap={0.75}>
      <Box sx={{ width: 10, height: 2, bgcolor: color }} />
      <Typography variant="caption" sx={{ flex: 1 }}>
        {label}
      </Typography>
      <Typography variant="caption" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
    </Stack>
  )
}
