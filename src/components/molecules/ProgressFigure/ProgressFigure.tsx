import React from 'react'
import { LinearProgress, Stack, Typography, type SxProps, type Theme } from '@mui/material'

export interface ProgressFigureProps {
  /** Small caption above the value. */
  label: string
  /** The headline number, already formatted. */
  value: string
  /** Muted line under the value. */
  note?: string
  /** `warn` colours the value as a warning. */
  tone?: 'warn'
  sx?: SxProps<Theme>
  className?: string
}

/** One headline number in a progress panel: label, large value and an optional note. */
export function ProgressFigure({ label, value, note, tone, sx, className }: ProgressFigureProps) {
  return (
    <Stack
      data-ui="progress-figure"
      gap={0.25}
      className={className}
      sx={[{ minWidth: 130 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography
        sx={(t) => ({
          fontFamily: t.tokens?.font?.condensed,
          fontWeight: 600,
          fontSize: 28,
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
          color:
            tone === 'warn' ? (t.tokens?.status?.wip?.main ?? t.palette.warning.main) : undefined,
        })}
      >
        {value}
      </Typography>
      {note && (
        <Typography variant="caption" color="text.secondary">
          {note}
        </Typography>
      )}
    </Stack>
  )
}

export interface TallyBarProps {
  label: string
  done: number
  total: number
  note?: string
}

/** A done-of-total bar (criteria met, changes done, tests passing). */
export function TallyBar({ label, done, total, note }: TallyBarProps) {
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <Stack data-ui="tally-bar" gap={0.5} sx={{ flex: '1 1 180px', minWidth: 160 }}>
      <Stack direction="row" justifyContent="space-between" gap={1}>
        <Typography variant="body2">{label}</Typography>
        <Typography
          variant="body2"
          sx={{ fontVariantNumeric: 'tabular-nums' }}
          color="text.secondary"
        >
          {total ? `${done} / ${total}` : 'none yet'}
          {note ? ` · ${note}` : ''}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={pct}
        aria-label={`${label}: ${done} of ${total}`}
        sx={{ height: 6, borderRadius: 3 }}
      />
    </Stack>
  )
}
