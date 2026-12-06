import React from 'react'
import { Box, LinearProgress, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'

import {
  DEFAULT_WARN_AT,
  STATUS_COLOR,
  formatPercent,
  formatQuantity,
  usageRatio,
  usageStatus,
  withUnit,
  type Quantity,
  type UsageStatus,
} from '../usage.utils'

export interface QuotaBarProps {
  /** Usage this period (a decimal string from the usage service, or a number). */
  used: Quantity
  /** The effective limit; null or undefined for no limit. */
  limit?: Quantity | null
  /** The status the service reported; derived from `used`, `limit` and `warnAt` when left out. */
  status?: UsageStatus
  /** The share of the limit that turns the bar amber (default 0.8). */
  warnAt?: number
  /** A hard limit refuses use once reached; a soft one only alerts. */
  limitKind?: 'soft' | 'hard'
  /** The meter's unit, e.g. `request` or `token`. */
  unit?: string
  /** What the bar measures; also its accessible name. */
  label?: string
  /** Show `label` above the bar (default true); false keeps it as the accessible name only. */
  showLabel?: boolean
  /** Show the `used of limit · percent` line under the bar (default true). */
  showValues?: boolean
  sx?: SxProps<Theme>
}

/**
 * A quota as a bar: how much of the limit this period has used, green below
 * the warning share, amber from it, red from 100% (usage-metering-1 7.2).
 */
export const QuotaBar = ({
  used,
  limit,
  status,
  warnAt = DEFAULT_WARN_AT,
  limitKind,
  unit,
  label,
  showLabel = true,
  showValues = true,
  sx,
}: QuotaBarProps) => {
  const ratio = usageRatio(used, limit)
  const state = status ?? usageStatus(used, limit, warnAt)
  const unlimited = limit === null || limit === undefined
  const value = unlimited
    ? 0
    : ratio === null
      ? state === 'exceeded'
        ? 100
        : 0
      : Math.min(100, ratio * 100)
  const usedText = withUnit(formatQuantity(used), used, unit)
  const summary = unlimited
    ? `${usedText} · no limit`
    : `${formatQuantity(used)} of ${withUnit(formatQuantity(limit), limit, unit)}${ratio === null ? '' : ` · ${formatPercent(ratio)}`}`
  const note =
    state === 'exceeded'
      ? limitKind === 'hard'
        ? 'Limit reached: new use is refused'
        : 'Over the limit'
      : null

  return (
    <Box sx={sx} data-status={state}>
      {label && showLabel && (
        <Typography variant="body2" component="div" sx={{ mb: 0.5 }}>
          {label}
        </Typography>
      )}
      <LinearProgress
        variant="determinate"
        value={value}
        color={STATUS_COLOR[state]}
        aria-label={label ?? 'Quota used'}
        aria-valuetext={summary}
        sx={{ height: 8, borderRadius: 4 }}
      />
      {showValues && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mt: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            {summary}
          </Typography>
          {note && (
            <Typography variant="caption" color="error.main" sx={{ fontWeight: 500 }}>
              {note}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  )
}
