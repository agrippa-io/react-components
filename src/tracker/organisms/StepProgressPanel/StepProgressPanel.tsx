import React from 'react'
import {
  Alert,
  Box,
  LinearProgress,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from '@mui/material'

import { formatDateTime, formatMinutes } from '../../format'
import type { StepProgressPanelProps } from '../../types/groupA'

const STAGE_LABEL: Record<string, string> = {
  planned: 'Planned',
  in_progress: 'In progress',
  in_review: 'In review',
  done: 'Done',
}

/** One headline number: label, big value, an optional note under it (condensed face, as the tracker sets it). */
function Figure({
  label,
  value,
  note,
  tone,
}: {
  label: string
  value: string
  note?: string
  tone?: 'warn'
}) {
  return (
    <Stack gap={0.25} sx={{ minWidth: 130 }}>
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography
        sx={(t) => ({
          fontFamily: t.tokens.font?.condensed,
          fontWeight: 600,
          fontSize: 28,
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
          color: tone === 'warn' ? t.tokens.status?.wip?.main : undefined,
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

/** A done-of-total bar (criteria met, changes done, tests passing). */
function Tally({
  label,
  done,
  total,
  note,
}: {
  label: string
  done: number
  total: number
  note?: string
}) {
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <Stack gap={0.5} sx={{ flex: '1 1 180px', minWidth: 160 }}>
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

/**
 * The in-progress tracker: where the step is on planned → in progress → in
 * review → done (with when it got there), time spent against the estimate,
 * and how much of its criteria, changes and tests are done.
 */
export function StepProgressPanel({
  progress,
  status,
  estimateBasis,
  className,
}: StepProgressPanelProps) {
  const active = progress.stages.findIndex((s) => s.state === 'current')
  const { elapsedMinutes, estimate } = progress
  return (
    <Paper
      component="section"
      aria-label="Progress"
      className={className}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}
    >
      {status === 'blocked' && <Alert severity="error">This step is blocked.</Alert>}
      {status === 'left_out' && <Alert severity="info">This step was left out.</Alert>}
      <Stepper
        activeStep={active === -1 ? progress.stages.length : active}
        alternativeLabel
        aria-label="Status pipeline"
      >
        {progress.stages.map((s) => (
          <Step key={s.status} completed={s.state === 'done'}>
            <StepLabel
              optional={
                <Typography variant="caption" color="text.secondary">
                  {s.at ? formatDateTime(s.at) : s.state === 'upcoming' ? '—' : ''}
                </Typography>
              }
            >
              {STAGE_LABEL[s.status]}
            </StepLabel>
          </Step>
        ))}
      </Stepper>
      <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        <Figure
          label="Progress"
          value={progress.percent == null ? '—' : `${progress.percent}%`}
          note={progress.percent == null ? 'add criteria, changes or tests' : undefined}
        />
        <Figure
          label="Estimate"
          value={formatMinutes(estimate.minutes)}
          note={estimate.source === 'default' ? `default: ${estimateBasis}` : 'set on the step'}
        />
        <Figure
          label="Time spent"
          value={elapsedMinutes == null ? 'Not started' : formatMinutes(elapsedMinutes)}
          note={
            progress.overEstimate && elapsedMinutes != null
              ? `over the estimate by ${formatMinutes(elapsedMinutes - estimate.minutes)}`
              : undefined
          }
          tone={progress.overEstimate ? 'warn' : undefined}
        />
      </Box>
      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        <Tally label="Acceptance criteria" {...progress.criteria} />
        <Tally label="Changes" {...progress.changes} />
        <Tally
          label="Tests passing"
          {...progress.tests}
          note={progress.failingTests ? `${progress.failingTests} failing` : undefined}
        />
      </Box>
    </Paper>
  )
}
