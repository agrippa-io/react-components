import React from 'react'
import { Alert, Box, Chip, LinearProgress, Paper, Stack, Typography } from '@mui/material'

import { TrackerLink } from '../../molecules/shared'
import type { CiQueuePanelProps, CiQueueRow, CiQueueTestsModel } from '../../types'
import { TestCount, mono, tk } from '../shared'

/** What the run belongs to: its step, stage or epic when a live session works in that checkout, else the checkout's name. */
function Owner({ row }: { row: CiQueueRow }) {
  const { owner } = row
  const sx = { ...mono, fontWeight: 600, overflowWrap: 'anywhere' as const }
  if (!owner)
    return (
      <Box component="span" sx={sx}>
        {row.worktree}
      </Box>
    )
  const text = [owner.epicKey, owner.itemKey ?? owner.sliceKey].filter(Boolean).join(' › ')
  const to = owner.itemKey
    ? `/steps/${owner.epicKey}:${owner.itemKey}`
    : owner.sliceKey
      ? `/stages/${owner.epicKey}:${owner.sliceKey}`
      : `/epics/${owner.epicKey}`
  return (
    <TrackerLink to={to} underline="hover" sx={sx}>
      {text}
    </TrackerLink>
  )
}

const testsLabel = (tests: CiQueueTestsModel) =>
  [
    tests.total === null ? `${tests.done} tests run` : `${tests.done} of ${tests.total} tests run`,
    `${tests.passed} passed`,
    `${tests.failed} failed`,
    ...(tests.skipped ? [`${tests.skipped} skipped`] : []),
  ].join(', ')

/**
 * A running run's tests: how many ran of how many it should run, a bar split
 * into passed (green), failed (red) and skipped (grey), and the two counts.
 * Without a total (no earlier passing run of the repo) there is no bar.
 */
function Tests({ tests }: { tests: CiQueueTestsModel | null }) {
  if (!tests)
    return (
      <Typography variant="caption" data-testid="ci-queue-tests" sx={{ display: 'block', mt: 1 }}>
        No test counts from this run yet
      </Typography>
    )
  const { total } = tests
  const share = (n: number, of: number) => `${(n / of) * 100}%`
  return (
    <Stack
      direction="row"
      alignItems="center"
      columnGap={2}
      rowGap={0.5}
      flexWrap="wrap"
      data-testid="ci-queue-tests"
      sx={{ mt: 1 }}
    >
      <Typography
        component="span"
        sx={{ ...mono, fontSize: 13, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
      >
        <Box component="span" sx={{ fontWeight: 700 }}>
          {tests.done}
        </Box>
        <Box component="span" sx={{ color: 'text.secondary' }}>
          {tests.total === null ? ' tests' : ` / ${tests.total} tests`}
        </Box>
      </Typography>
      <Box
        role="img"
        aria-label={testsLabel(tests)}
        sx={(t) => ({
          flex: '1 1 160px',
          minWidth: 120,
          height: 8,
          borderRadius: 4,
          overflow: 'hidden',
          display: 'flex',
          gap: '2px',
          bgcolor: tests.total === null ? 'transparent' : tk(t).status.plan.background,
        })}
      >
        {total !== null && (
          <>
            <Box
              sx={(t) => ({
                width: share(tests.passed, total),
                bgcolor: tk(t).status.done.main,
                transition: 'width .4s ease',
              })}
            />
            {tests.failed > 0 && (
              <Box
                sx={(t) => ({
                  width: share(tests.failed, total),
                  minWidth: 6,
                  bgcolor: tk(t).limit,
                  transition: 'width .4s ease',
                })}
              />
            )}
            {tests.skipped > 0 && (
              <Box
                sx={{
                  width: share(tests.skipped, total),
                  bgcolor: 'text.disabled',
                  transition: 'width .4s ease',
                }}
              />
            )}
          </>
        )}
      </Box>
      <Stack direction="row" alignItems="center" gap={1.5}>
        <TestCount kind="passed" count={tests.passed} />
        <TestCount kind="failed" count={tests.failed} />
        {tests.skipped > 0 && (
          <Typography
            variant="caption"
            sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
          >
            {tests.skipped} skipped
          </Typography>
        )}
      </Stack>
    </Stack>
  )
}

function Row({ row }: { row: CiQueueRow }) {
  const running = row.state === 'running'
  const failing = (row.tests?.failed ?? 0) > 0
  const who = row.owner
    ? `${row.owner.epicKey} ${row.owner.itemKey ?? row.owner.sliceKey ?? ''}`.trim()
    : row.worktree
  return (
    <Box
      component="li"
      data-testid="ci-queue-row"
      aria-label={`${row.position}. ${who}, ${row.state}`}
      sx={(t) => ({
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr)',
        columnGap: 1.5,
        alignItems: 'start',
        px: 2,
        py: running ? 1.75 : 1.25,
        listStyle: 'none',
        borderTop: 1,
        borderColor: 'divider',
        // A running run carries a stripe: the accent, amber once past its estimate, red once a test failed.
        boxShadow: running
          ? `inset 3px 0 0 ${failing ? tk(t).limit : row.overdue ? tk(t).status.wip.main : tk(t).accent}`
          : 'none',
      })}
    >
      <Box
        sx={(t) => ({
          ...mono,
          display: 'grid',
          placeItems: 'center',
          width: 26,
          height: 26,
          borderRadius: '50%',
          fontSize: 12,
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          color: running ? tk(t).status.review.main : tk(t).status.plan.main,
          bgcolor: running ? tk(t).status.review.background : tk(t).status.plan.background,
        })}
      >
        {row.position}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Stack
          direction="row"
          columnGap={2}
          rowGap={0.25}
          alignItems="baseline"
          justifyContent="space-between"
          flexWrap="wrap"
          sx={{ minHeight: 26 }}
        >
          <Stack direction="row" gap={1} alignItems="baseline" flexWrap="wrap" sx={{ minWidth: 0 }}>
            <Owner row={row} />
            <Typography variant="caption" color="text.secondary">
              {row.repoName}
            </Typography>
            {row.owner && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ overflowWrap: 'anywhere' }}
              >
                {row.worktree}
              </Typography>
            )}
          </Stack>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
          >
            {row.timing}
          </Typography>
        </Stack>
        <LinearProgress
          variant={
            row.percent === null ? (running ? 'indeterminate' : 'determinate') : 'determinate'
          }
          value={row.percent ?? 0}
          color={row.overdue ? 'warning' : running ? 'primary' : 'inherit'}
          aria-label={
            row.percent === null
              ? `${running ? 'Running' : 'Waiting'}, no estimate yet`
              : `${running ? 'Run' : 'Wait'} ${row.percent}% through`
          }
          sx={{ mt: 0.5, height: 4, borderRadius: 2, color: 'text.disabled' }}
        />
        {running && <Tests tests={row.tests} />}
      </Box>
    </Box>
  )
}

function Section({ label, rows, empty }: { label: string; rows: CiQueueRow[]; empty: string }) {
  return (
    <Box component="section" aria-label={label}>
      <Typography
        component="h3"
        sx={{
          px: 2,
          py: 1,
          fontSize: 12,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          color: 'text.secondary',
        }}
      >
        {`${label} · ${rows.length}`}
      </Typography>
      {rows.length ? (
        <Box component="ol" sx={{ m: 0, p: 0 }}>
          {rows.map((r) => (
            <Row key={r.id} row={r} />
          ))}
        </Box>
      ) : (
        <Typography color="text.secondary" sx={{ px: 2, pb: 1.5 }}>
          {empty}
        </Typography>
      )}
    </Box>
  )
}

/**
 * One machine's ci-local queue: how many runs work at once, the runs in
 * progress with how far each is through its usual time and the tests it has
 * run (how many of how many, passed and failed), then the ones waiting in
 * the order they will start, each with when it should get a slot.
 */
export function CiQueuePanel({ queue, className }: CiQueuePanelProps) {
  const { summary, rows } = queue
  const running = rows.filter((r) => r.state === 'running')
  const waiting = rows.filter((r) => r.state === 'waiting')
  const noEstimates = rows.length > 0 && rows.every((r) => !r.estimated)
  return (
    <Paper
      variant="outlined"
      component="section"
      aria-label={`ci-local queue on ${queue.host}`}
      className={className}
    >
      <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap" sx={{ px: 2, py: 1.5 }}>
        <Typography variant="h3" component="h2" sx={{ mr: 1 }}>
          {queue.host}
        </Typography>
        <Chip
          size="small"
          color={summary.running ? 'warning' : 'default'}
          variant={summary.running ? 'filled' : 'outlined'}
          label={`${summary.running} running`}
        />
        <Chip size="small" variant="outlined" label={`${summary.waiting} waiting`} />
        <Chip
          size="small"
          variant="outlined"
          label={queue.parallel ? `${queue.parallel} at a time` : 'no limit'}
        />
        {summary.clearsLabel !== null && (
          <Typography variant="body2" color="text.secondary" data-testid="ci-queue-clears">
            {summary.clearsLabel}
          </Typography>
        )}
        {summary.tests && (
          <Stack
            direction="row"
            alignItems="center"
            gap={1.5}
            aria-label="Tests of the running runs"
            data-testid="ci-queue-tests-total"
            sx={{ ml: 'auto' }}
          >
            <TestCount kind="passed" count={summary.tests.passed} />
            <TestCount kind="failed" count={summary.tests.failed} />
          </Stack>
        )}
      </Stack>
      {queue.stale && (
        <Alert severity="warning" sx={{ mx: 2, mb: 1 }}>
          The runner {queue.runner} has not reported since{' '}
          {new Date(queue.reportedAt).toLocaleTimeString()}: the queue may have moved.
        </Alert>
      )}
      {noEstimates && (
        <Alert severity="info" sx={{ mx: 2, mb: 1 }}>
          No estimates yet: the runner learns how long a run takes from the first one it sees start
          and finish.
        </Alert>
      )}
      {rows.length ? (
        <>
          <Section label="Running now" rows={running} empty="Nothing is running." />
          <Section
            label="Waiting, in order"
            rows={waiting}
            empty="Nothing is waiting: the next run starts at once."
          />
        </>
      ) : (
        <Typography color="text.secondary" sx={{ px: 2, pb: 2 }}>
          Nothing is queued: the next <code>ci-local</code> run starts at once.
        </Typography>
      )}
    </Paper>
  )
}
