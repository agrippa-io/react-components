import React, { useId } from 'react'
import { alpha, Box, Paper, Stack, Typography } from '@mui/material'
import type { Theme } from '@mui/material'

import { formatDurationExact, formatProductivity, productivity } from '../../format'
import type { TimeSavedCardProps } from '../../types'

function Figure({ label, minutes }: { label: string; minutes: number }) {
  return (
    <Stack gap={0.5} alignItems="center">
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography
        sx={(t) => ({
          fontFamily: t.tokens.font?.condensed,
          fontWeight: 600,
          fontSize: { xs: 20, sm: 22 },
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
        })}
      >
        {formatDurationExact(minutes)}
      </Typography>
    </Stack>
  )
}

/**
 * Three tiers, largest first: productivity (estimated ÷ actual, "1.7x"), time saved on
 * finished work under it in a quieter shade of the same tone, then the estimate and the
 * actual time. Over the estimate → "Over estimate", in the warning tone. Nothing finished
 * yet → dashes and a note.
 */
export function TimeSavedCard({ value, where, className }: TimeSavedCardProps) {
  const id = useId()
  const over = value.saved < 0
  const empty = value.finished === 0
  const tone = (t: Theme) =>
    (over ? t.tokens.status?.wip?.main : t.tokens.status?.done?.main) ?? t.palette.text.primary
  const label = over ? 'Over estimate' : 'Time saved'
  const note = !where
    ? empty
      ? 'Fills in once the step is done.'
      : 'Its estimate against the time it took.'
    : empty
      ? `Fills in as steps ${where} finish.`
      : `On ${value.finished} finished ${value.finished === 1 ? 'step' : 'steps'} ${where}.`
  return (
    <Paper
      component="section"
      data-ui="time-saved-card"
      className={className}
      aria-labelledby={id}
      sx={{
        p: { xs: 2.5, sm: 3 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2.5,
        textAlign: 'center',
      }}
    >
      <Stack gap={1} alignItems="center">
        <Typography variant="overline" color="text.secondary">
          Productivity
        </Typography>
        <Typography
          sx={(t) => ({
            fontFamily: t.tokens.font?.condensed,
            fontWeight: 700,
            fontSize: { xs: 48, sm: 64 },
            lineHeight: 1,
            letterSpacing: '-0.01em',
            fontVariantNumeric: 'tabular-nums',
            color: empty ? t.palette.text.secondary : tone(t),
          })}
        >
          {formatProductivity(empty ? null : productivity(value))}
        </Typography>
      </Stack>
      <Stack gap={0.75} alignItems="center">
        <Typography variant="overline" component="h2" id={id} color="text.secondary">
          {label}
        </Typography>
        <Typography
          sx={(t) => ({
            fontFamily: t.tokens.font?.condensed,
            fontWeight: 600,
            fontSize: { xs: 30, sm: 38 },
            lineHeight: 1,
            letterSpacing: '-0.01em',
            fontVariantNumeric: 'tabular-nums',
            // Quieter than the headline above it: the same tone, let through.
            color: empty ? t.palette.text.secondary : alpha(tone(t), 0.8),
          })}
        >
          {empty ? '—' : `${over ? '+' : ''}${formatDurationExact(value.saved)}`}
        </Typography>
        <Typography variant="caption">{note}</Typography>
      </Stack>
      {!empty && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            width: '100%',
            maxWidth: 560,
            borderTop: 1,
            borderColor: 'divider',
            pt: 2,
          }}
        >
          <Figure label="Estimated" minutes={value.estimated} />
          <Figure label="Actual" minutes={value.actual} />
        </Box>
      )}
    </Paper>
  )
}
