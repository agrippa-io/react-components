import React from 'react'
import { Card, CardActionArea, CardContent, Chip, Skeleton, Typography, Box } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'

import { QuotaBar } from '../QuotaBar'
import {
  DEFAULT_WARN_AT,
  STATUS_COLOR,
  formatQuantity,
  usageStatus,
  type Quantity,
  type UsageStatus,
} from '../usage.utils'

export interface UsageTileProps {
  /** The meter's name, e.g. `API requests`. */
  label: string
  /** Usage this period. */
  value: Quantity
  /** The effective limit; leave it out (or null) for a meter with no quota. */
  limit?: Quantity | null
  unit?: string
  /** The status the service reported; derived when left out. */
  status?: UsageStatus
  warnAt?: number
  limitKind?: 'soft' | 'hard'
  /** A line under the value, e.g. `This month` or `Updated 1 minute ago`. */
  caption?: React.ReactNode
  /** Where the limit comes from, e.g. `Plan`, `Override`. */
  source?: string
  loading?: boolean
  /** Shown in place of the value when the figures could not be read. */
  error?: React.ReactNode
  onClick?: () => void
  sx?: SxProps<Theme>
}

const STATUS_LABEL: Record<UsageStatus, string> = {
  ok: 'Within limit',
  warning: 'Near limit',
  exceeded: 'Over limit',
  unlimited: 'No limit',
}

/**
 * One meter's usage this period against its limit (usage-metering-1 7.2): the
 * value, a status chip and a `QuotaBar`. Without a limit it shows the value alone.
 */
export const UsageTile = ({
  label,
  value,
  limit,
  unit,
  status,
  warnAt = DEFAULT_WARN_AT,
  limitKind,
  caption,
  source,
  loading = false,
  error,
  onClick,
  sx,
}: UsageTileProps) => {
  const state = status ?? usageStatus(value, limit, warnAt)
  const hasLimit = limit !== null && limit !== undefined

  const body = (
    <CardContent>
      <Box
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}
      >
        <Typography variant="subtitle2" color="text.secondary" component="h3">
          {label}
        </Typography>
        {!loading && !error && hasLimit && (
          <Chip
            size="small"
            variant="outlined"
            color={STATUS_COLOR[state]}
            label={STATUS_LABEL[state]}
          />
        )}
      </Box>
      {loading ? (
        <Box aria-busy="true" aria-label={`${label}: loading`}>
          <Skeleton variant="text" width="50%" sx={{ fontSize: '2rem' }} />
          <Skeleton variant="rounded" height={8} />
        </Box>
      ) : error ? (
        <Typography variant="body2" color="error" role="alert" sx={{ mt: 1 }}>
          {error}
        </Typography>
      ) : (
        <>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, mt: 0.5 }}>
            <Typography
              variant="h4"
              component="p"
              title={formatQuantity(value, { compact: false })}
            >
              {formatQuantity(value)}
            </Typography>
            {unit && (
              <Typography variant="body2" color="text.secondary">
                {unit}
              </Typography>
            )}
          </Box>
          {caption && (
            <Typography variant="caption" color="text.secondary" component="p">
              {caption}
            </Typography>
          )}
          {hasLimit && (
            <QuotaBar
              used={value}
              limit={limit}
              status={state}
              limitKind={limitKind}
              unit={unit}
              label={`${label} quota`}
              showLabel={false}
              sx={{ mt: 1.5 }}
            />
          )}
          {source && hasLimit && (
            <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 0.5 }}>
              Limit from {source}
              {limitKind ? ` · ${limitKind}` : ''}
            </Typography>
          )}
        </>
      )}
    </CardContent>
  )

  return (
    <Card variant="outlined" sx={sx} data-status={loading || error ? undefined : state}>
      {onClick ? <CardActionArea onClick={onClick}>{body}</CardActionArea> : body}
    </Card>
  )
}
