import React from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { TonePill } from '../../../components/atoms/TonePill'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { formatDateTime, since } from '../../format'
import { PILL_SX, TrackerLink, monoFont, statusColor } from '../../molecules/shared'
import type { StageRunsPanelProps } from '../../types/groupA'
import { useNowMs } from '../shared'

const JOB_TONE: Record<string, string> = {
  pending: 'plan',
  running: 'wip',
  finished: 'done',
  failed: 'blocked',
}
const pill = (state: string) => (
  <TonePill sx={PILL_SX} tone={JOB_TONE[state] ?? 'plan'} label={state} />
)

/**
 * Orchestrator runs of the stage, latest first: the stage job (state,
 * attempts, heartbeat, last log lines) and its step jobs. A stage nobody has
 * run with `epic run` has none.
 */
export function StageRunsPanel({ runs, now, className }: StageRunsPanelProps) {
  const nowMs = useNowMs(now)
  return (
    <SectionPanel
      title="Runs"
      className={className}
      aside={runs.length ? `latest ${runs[0]!.runState}` : undefined}
    >
      {!runs.length && <Typography variant="caption">No orchestrator runs yet.</Typography>}
      {runs.map((r) => (
        <Stack
          key={r.runId}
          gap={1}
          role="group"
          aria-label={`Run ${r.runId.slice(0, 8)}`}
          sx={{
            borderTop: 1,
            borderColor: 'divider',
            pt: 1.25,
            '&:first-of-type': { borderTop: 0, pt: 0 },
          }}
        >
          <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
            <Typography sx={{ fontFamily: monoFont, fontSize: 13 }}>
              {r.runId.slice(0, 8)}
            </Typography>
            {pill(r.runState)}
            <Typography variant="caption" color="text.secondary">
              {formatDateTime(r.createdAt)}
            </Typography>
          </Stack>
          {r.job && (
            <Stack gap={0.5}>
              <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
                <Typography variant="body2">Stage job</Typography>
                {pill(r.job.state)}
                <Typography variant="caption" color="text.secondary">
                  attempt {r.job.attempts}
                  {r.job.heartbeatAt ? ` · heartbeat ${since(r.job.heartbeatAt, nowMs)}` : ''}
                  {r.job.exitCode !== null ? ` · exit ${r.job.exitCode}` : ''}
                </Typography>
              </Stack>
              {r.job.error && (
                <Typography variant="body2" sx={(t) => ({ color: statusColor(t, 'blocked') })}>
                  {r.job.error}
                </Typography>
              )}
              {r.job.lastLog.length > 0 && (
                <Box
                  component="pre"
                  aria-label="Last log lines"
                  sx={(t) => ({
                    m: 0,
                    p: 1,
                    borderRadius: 1,
                    bgcolor: 'background.default',
                    fontFamily: monoFont(t),
                    fontSize: 12,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                  })}
                >
                  {r.job.lastLog.join('\n')}
                </Box>
              )}
            </Stack>
          )}
          {r.steps.map((j) => (
            <Stack
              key={j.key}
              direction="row"
              gap={1}
              alignItems="center"
              flexWrap="wrap"
              sx={{ pl: 1.5 }}
            >
              <TrackerLink to={j.href} sx={{ fontFamily: monoFont, fontSize: 13 }}>
                {j.key}
              </TrackerLink>
              {pill(j.state)}
              <Typography variant="caption" color="text.secondary">
                attempt {j.attempts}
                {j.heartbeatAt && j.state === 'running'
                  ? ` · heartbeat ${since(j.heartbeatAt, nowMs)}`
                  : ''}
                {j.error ? ` · ${j.error}` : ''}
              </Typography>
            </Stack>
          ))}
        </Stack>
      ))}
    </SectionPanel>
  )
}
