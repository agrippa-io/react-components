import React from 'react'
import {
  Box,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

import { formatDateTime, formatRunDuration, jobSummary } from '../../format'
import { RUN_STATE_LABEL } from '../../labels'
import { TrackerLink } from '../../molecules/shared'
import type { RunRow, RunsTableProps } from '../../types'
import { LabelPill, mono, tk } from '../shared'

const monoCell = { ...mono, fontSize: 13 }

/** A thin bar: finished, running and failed jobs as shares of every job. */
function JobBar({ run }: { run: RunRow }) {
  const { finished, failed, running, pending } = run.jobs
  const total = finished + failed + running + pending
  if (!total) return null
  const pct = (n: number) => `${(n / total) * 100}%`
  return (
    <Box
      aria-hidden="true"
      sx={{
        display: 'flex',
        height: 4,
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: 'divider',
        width: 140,
      }}
    >
      <Box sx={(t) => ({ width: pct(finished), bgcolor: tk(t).status.done.main })} />
      <Box sx={(t) => ({ width: pct(running), bgcolor: tk(t).status.wip.main })} />
      <Box sx={(t) => ({ width: pct(failed), bgcolor: tk(t).status.blocked.main })} />
    </Box>
  )
}

/** Runs, newest first: id (to the run page), epics, state, job progress, start, duration, actor. */
export function RunsTable({ runs, now, className }: RunsTableProps) {
  return (
    <Box
      className={className}
      sx={{
        overflowX: 'auto',
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
      }}
    >
      <Table size="small" aria-label="Runs">
        <TableHead>
          <TableRow>
            <TableCell>Run</TableCell>
            <TableCell>Epics</TableCell>
            <TableCell>State</TableCell>
            <TableCell>Jobs</TableCell>
            <TableCell>Started</TableCell>
            <TableCell>Duration</TableCell>
            <TableCell>Actor</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {runs.map((run) => (
            <TableRow key={run.id}>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <TrackerLink
                  to={`/runs/${run.id}`}
                  underline="always"
                  aria-label={`Run ${run.id}`}
                  sx={monoCell}
                >
                  {run.id.slice(0, 8)}
                </TrackerLink>
                {run.unblockOnReview && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    unblocks on review
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Stack direction="row" gap={1} flexWrap="wrap">
                  {run.epics.map((key) => (
                    <TrackerLink key={key} to={`/epics/${key}`} underline="always" variant="body2">
                      {key}
                    </TrackerLink>
                  ))}
                </Stack>
              </TableCell>
              <TableCell>
                <LabelPill map={RUN_STATE_LABEL} state={run.state} />
              </TableCell>
              <TableCell>
                <Stack gap={0.5}>
                  <Typography variant="body2">{jobSummary(run.jobs)}</Typography>
                  <JobBar run={run} />
                </Stack>
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <time dateTime={run.createdAt}>{formatDateTime(run.createdAt)}</time>
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap', ...monoCell }}>
                {formatRunDuration(
                  (run.finishedAt ? Date.parse(run.finishedAt) : Date.parse(now)) -
                    Date.parse(run.createdAt),
                )}
                {run.finishedAt ? '' : ' so far'}
              </TableCell>
              <TableCell>{run.actor}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  )
}
