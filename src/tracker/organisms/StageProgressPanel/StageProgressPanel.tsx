import React from 'react'
import { Box, Paper, Stack, Tooltip, Typography } from '@mui/material'

import { ProgressFigure, TallyBar } from '../../../components/molecules/ProgressFigure'
import { formatMinutes } from '../../format'
import { STATUS_PILL } from '../../labels'
import { statusColor } from '../../molecules/shared'
import type { StageProgressPanelProps } from '../../types/groupA'
import type { StatusKey } from '../../types/common'

const ORDER: StatusKey[] = ['done', 'in_review', 'in_progress', 'blocked', 'planned', 'left_out']

/**
 * The stage's progress: share done (by estimate), estimate and time left,
 * time elapsed, a bar of its steps by status, and criteria / changes / tests
 * across the stage and every step.
 */
export function StageProgressPanel({ progress, className }: StageProgressPanelProps) {
  const { steps, estimate } = progress
  const segments = ORDER.map((s) => ({ status: s, n: steps.byStatus[s] ?? 0 })).filter((s) => s.n)
  const over =
    estimate.totalMinutes !== null &&
    progress.elapsedMinutes !== null &&
    progress.elapsedMinutes > estimate.totalMinutes
  const word = (s: StatusKey) => STATUS_PILL[s].label.toLowerCase()
  return (
    <Paper
      component="section"
      aria-label="Stage progress"
      className={className}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}
    >
      <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        <ProgressFigure
          label="Progress"
          value={`${progress.percent}%`}
          note={`${steps.closed} of ${steps.total} steps closed`}
        />
        <ProgressFigure
          label="Estimate"
          value={estimate.totalMinutes === null ? '—' : formatMinutes(estimate.totalMinutes)}
          note={
            estimate.totalMinutes === null
              ? 'no step has an estimate'
              : `${estimate.source === 'stage' ? 'set on the stage' : 'sum of the steps'}${estimate.unestimatedSteps ? ` · ${estimate.unestimatedSteps} not estimated` : ''}`
          }
        />
        <ProgressFigure
          label="Left"
          value={
            estimate.remainingMinutes === null ? '—' : formatMinutes(estimate.remainingMinutes)
          }
          note={
            estimate.remainingMinutes === null
              ? undefined
              : `${formatMinutes(estimate.doneMinutes)} done`
          }
        />
        <ProgressFigure
          label="Elapsed"
          value={
            progress.elapsedMinutes === null
              ? 'Not started'
              : formatMinutes(progress.elapsedMinutes)
          }
          note={over ? 'longer than the whole estimate' : undefined}
          tone={over ? 'warn' : undefined}
        />
      </Box>
      <Stack gap={0.75}>
        <Typography variant="body2">Steps by status</Typography>
        {!steps.total ? (
          <Typography variant="caption">No steps yet.</Typography>
        ) : (
          <>
            <Box
              role="img"
              aria-label={segments.map((s) => `${s.n} ${word(s.status)}`).join(', ')}
              sx={{ display: 'flex', height: 12, borderRadius: 6, overflow: 'hidden', gap: '2px' }}
            >
              {segments.map((s) => (
                <Tooltip key={s.status} title={`${s.n} ${word(s.status)}`} describeChild>
                  <Box
                    data-status={s.status}
                    sx={(t) => ({ flex: s.n, bgcolor: statusColor(t, STATUS_PILL[s.status].tone) })}
                  />
                </Tooltip>
              ))}
            </Box>
            <Stack direction="row" gap={2} flexWrap="wrap">
              {segments.map((s) => (
                <Stack key={s.status} direction="row" gap={0.75} alignItems="center">
                  <Box
                    sx={(t) => ({
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: statusColor(t, STATUS_PILL[s.status].tone),
                    })}
                  />
                  <Typography variant="caption">
                    {s.n} {word(s.status)}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </>
        )}
      </Stack>
      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        <TallyBar label="Acceptance criteria" {...progress.criteria} />
        <TallyBar label="Changes" {...progress.changes} />
        <TallyBar
          label="Tests passing"
          done={progress.tests.passing}
          total={progress.tests.total}
          note={progress.tests.failing ? `${progress.tests.failing} failing` : undefined}
        />
      </Box>
    </Paper>
  )
}
