import React from 'react'
import { Box, Chip, Paper, Stack, Typography } from '@mui/material'

import { AppLink } from '../../../components/atoms/AppLink'
import { TonePill } from '../../../components/atoms/TonePill'
import { STATUS_PILL } from '../../labels'
import type { PhaseCardProps } from '../../types'

/** One step of the recommended order: why it's here, and what to pick up. */
export function PhaseCard({ rec, className }: PhaseCardProps) {
  const { epic, estimate } = rec
  const { label, tone } = STATUS_PILL[epic.status]
  return (
    <Paper
      component="article"
      data-ui="phase-card"
      className={className}
      aria-labelledby={`phase-${epic.key}`}
      sx={{
        p: 2.5,
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr)',
        columnGap: 2,
        rowGap: 1.25,
      }}
    >
      <Typography
        aria-label={`Step ${rec.rank}`}
        sx={(t) => ({
          gridRow: 'span 4',
          fontFamily: t.tokens.font?.condensed,
          fontWeight: 600,
          fontSize: 30,
          lineHeight: 1,
          color: t.palette.primary.main,
          minWidth: '1.5ch',
        })}
      >
        {rec.rank}
      </Typography>

      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        gap={2}
        flexWrap="wrap"
        sx={{ minWidth: 0 }}
      >
        <Stack gap={0.5} sx={{ minWidth: 0 }}>
          <AppLink
            to={`/epics/${epic.key}`}
            id={`phase-${epic.key}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <Typography variant="h3" component="span">
              {epic.title}
            </Typography>
          </AppLink>
          <Typography variant="caption" sx={{ fontFamily: (t) => t.tokens.font?.mono }}>
            {epic.key} · {Math.round(rec.progress * 100)}% of slices done · {rec.remainingSlices}{' '}
            left · score {rec.score}
          </Typography>
          {estimate && (
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              ≈ {estimate.timeLabel} to complete · {estimate.steps}{' '}
              {estimate.steps === 1 ? 'step' : 'steps'}
            </Typography>
          )}
        </Stack>
        <TonePill tone={tone} label={label} />
      </Stack>

      <Stack component="ul" gap={0.5} sx={{ m: 0, pl: 2.5 }}>
        {rec.reasons.map((r) => (
          <li key={r}>
            <Typography variant="body2">{r}</Typography>
          </li>
        ))}
        {rec.circular && (
          <li>
            <Typography variant="body2" color="warning.main">
              Circular reference with another open epic: placed by your order, then by score.
            </Typography>
          </li>
        )}
      </Stack>

      <Box>
        {rec.next.length ? (
          <Stack direction="row" gap={0.75} flexWrap="wrap" alignItems="center">
            <Typography variant="caption">Next:</Typography>
            {rec.next.map((n) => (
              <Chip
                key={n.key}
                size="small"
                variant="outlined"
                label={`${n.key} · ${n.title.length > 48 ? `${n.title.slice(0, 47)}…` : n.title}`}
                title={`${n.key}: ${n.title} (${n.status.replace('_', ' ')})`}
              />
            ))}
          </Stack>
        ) : (
          <Typography variant="caption">
            No open items: close the remaining {rec.remainingSlices === 1 ? 'slice' : 'slices'}.
          </Typography>
        )}
      </Box>
    </Paper>
  )
}
