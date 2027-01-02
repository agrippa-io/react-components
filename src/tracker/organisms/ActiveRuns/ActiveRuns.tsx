import React from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { Eyebrow } from '../../../components/atoms/Eyebrow'
import { TonePill } from '../../../components/atoms/TonePill'
import { formatDateTime } from '../../format'
import { TrackerLink, monoFont } from '../../molecules/shared'
import { RUN_STATE_LABEL } from '../../labels'
import { jobSummary } from '../../format'
import { runDuration } from '../../runs'
import type { ActiveRunsProps } from '../../types'

/**
 * The epic's runs that are still going (`epic run`), each linking to its live
 * run page: job progress, when it started, how long so far, and the other
 * epics it orchestrates alongside this one. Renders nothing when no run is going.
 */
export function ActiveRuns({ epicKey, runs, now, className }: ActiveRunsProps) {
  if (!runs.length) return null
  return (
    <Stack
      component="section"
      data-ui="active-runs"
      className={className}
      aria-label={runs.length > 1 ? 'Active runs' : 'Active run'}
      gap={1.5}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="baseline"
        gap={2}
        flexWrap="wrap"
      >
        <Eyebrow>{runs.length > 1 ? `${runs.length} active runs` : 'Active run'}</Eyebrow>
        <TrackerLink to={`/runs?epic=${encodeURIComponent(epicKey)}`} variant="body2">
          All runs of this epic
        </TrackerLink>
      </Stack>
      {runs.map((run) => {
        const others = run.epics.filter((k) => k !== epicKey)
        const state = RUN_STATE_LABEL[run.state]
        return (
          <Box
            key={run.id}
            sx={(t) => ({
              p: 2,
              bgcolor: 'background.paper',
              border: 1,
              borderColor: (t as { tokens?: { status?: { wip?: { main?: string } } } }).tokens
                ?.status?.wip?.main,
              borderRadius: 2,
            })}
          >
            <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
              <TonePill tone={state.tone} label={state.label} />
              <TrackerLink
                to={`/runs/${run.id}`}
                aria-label={`Follow run ${run.id}`}
                sx={{ fontFamily: monoFont, fontSize: 13 }}
              >
                Run {run.id.slice(0, 8)}
              </TrackerLink>
              <Typography variant="body2">{jobSummary(run.jobs)}</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Started <time dateTime={run.createdAt}>{formatDateTime(run.createdAt)}</time> by{' '}
              {run.actor}
              {' · '}
              {runDuration(run, now)} so far
              {run.unblockOnReview && ' · unblocks on review'}
              {others.length > 0 && (
                <>
                  {' · with '}
                  {others.map((key, i) => (
                    <span key={key}>
                      {i > 0 && ', '}
                      <TrackerLink to={`/epics/${key}`}>{key}</TrackerLink>
                    </span>
                  ))}
                </>
              )}
            </Typography>
          </Box>
        )
      })}
    </Stack>
  )
}
