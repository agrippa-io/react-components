import React from 'react'
import {
  Alert,
  AlertTitle,
  Box,
  Chip,
  LinearProgress,
  Link,
  Paper,
  Stack,
  Typography,
} from '@mui/material'

import { formatSpan } from '../../format'
import { MERGE_STATE_LABEL, mergeModeNotice } from '../../labels'
import { TrackerLink } from '../../molecules/shared'
import type {
  MergeQueuePanelProps,
  MergeQueuePrCiModel,
  MergeQueuePrItem,
  MergeStateKey,
} from '../../types'
import { mono, tk } from '../shared'

const COLOR: Record<MergeStateKey, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
  merging: 'info',
  next: 'info',
  ready: 'success',
  waiting_checks: 'default',
  failed: 'error',
  blocked: 'warning',
  merged: 'success',
  closed: 'default',
}

/** The anchor of a PR's row, so a blocked row can link to what it waits for, also in another lane. */
const prAnchor = (pr: string) => `merge-pr-${pr.replace(/[^A-Za-z0-9]+/g, '-')}`

/** A running run on its PR: how far through its usual time, and the tests it has run. */
function Running({ ci }: { ci: MergeQueuePrCiModel }) {
  const t = ci.tests
  return (
    <>
      <Stack direction="row" columnGap={1.5} rowGap={0.25} alignItems="baseline" flexWrap="wrap">
        <Typography variant="caption" sx={{ fontWeight: 600 }}>
          ci-local running on {ci.host}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {ci.timing}
        </Typography>
        {t && (
          <Typography
            variant="caption"
            sx={{ fontVariantNumeric: 'tabular-nums' }}
            data-testid="merge-ci-tests"
          >
            {t.total === null ? `${t.done} tests run` : `${t.done} of ${t.total} tests run`}
            {' · '}
            {t.passed} passed{' · '}
            <Box
              component="span"
              sx={(th) => ({
                fontWeight: t.failed ? 700 : 400,
                color: t.failed ? tk(th).limit : 'inherit',
              })}
            >
              {t.failed} failed
            </Box>
          </Typography>
        )}
      </Stack>
      <LinearProgress
        variant={ci.percent === null ? 'indeterminate' : 'determinate'}
        value={ci.percent ?? 0}
        color={ci.overdue ? 'warning' : 'primary'}
        aria-label={
          ci.percent === null
            ? 'Checks running, no estimate yet'
            : `Checks ${ci.percent}% through their usual time`
        }
        sx={{ mt: 0.5, height: 4, borderRadius: 2, maxWidth: 360 }}
      />
    </>
  )
}

/** A PR's ci-local run: running, waiting with its place in line, or missing when the PR needs one. */
function CiState({ ci }: { ci: MergeQueuePrCiModel }) {
  const attention = ci.state === 'none' || ci.farBack
  return (
    <Box
      data-testid="merge-ci"
      data-ci={ci.state}
      data-attention={attention || undefined}
      aria-label={ci.words}
      role="group"
      sx={(t) => ({
        mt: 0.75,
        pl: 1.25,
        borderLeft: 3,
        borderColor: attention
          ? tk(t).status.wip.main
          : ci.state === 'running'
            ? tk(t).accent
            : 'divider',
      })}
    >
      {ci.state === 'none' && (
        <Typography
          variant="caption"
          sx={(t) => ({ fontWeight: 600, color: tk(t).status.wip.main })}
        >
          ⚠ No ci-local run: it waits for a ci-ok that nothing is working on
        </Typography>
      )}
      {ci.state === 'running' && <Running ci={ci} />}
      {ci.state === 'waiting' && (
        <Stack direction="row" columnGap={1.5} rowGap={0.25} alignItems="baseline" flexWrap="wrap">
          <Typography
            variant="caption"
            sx={(t) => ({ fontWeight: 600, ...(ci.farBack && { color: tk(t).status.wip.main }) })}
          >
            {ci.farBack ? '⚠ ' : ''}ci-local {ci.place} on {ci.host}
            {ci.farBack
              ? `: ${ci.ahead} ${ci.ahead === 1 ? 'run gets' : 'runs get'} a slot first`
              : ''}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {ci.timing}
          </Typography>
        </Stack>
      )}
    </Box>
  )
}

function Row({ pr, now, inQueue }: { pr: MergeQueuePrItem; now: number; inQueue: Set<string> }) {
  const since = Math.max(0, (now - Date.parse(pr.since)) / 1000)
  return (
    <Stack
      component="li"
      id={prAnchor(pr.pr)}
      data-testid="merge-queue-row"
      aria-label={`${pr.pr}, ${MERGE_STATE_LABEL[pr.state]}`}
      direction="row"
      gap={2}
      alignItems="flex-start"
      sx={{ px: 2, py: 1.25, listStyle: 'none', borderTop: 1, borderColor: 'divider' }}
    >
      <Typography sx={{ ...mono, width: 28, textAlign: 'right', color: 'text.secondary' }}>
        {pr.position ?? '–'}
      </Typography>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <Link
            href={pr.url}
            target="_blank"
            rel="noreferrer"
            underline="hover"
            sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}
          >
            #{pr.pr.split('#')[1]}
          </Link>
          {pr.epicKey && pr.itemKey && (
            <TrackerLink to={`/steps/${pr.epicKey}:${pr.itemKey}`} underline="hover" sx={mono}>
              {`${pr.epicKey} › ${pr.itemKey}`}
            </TrackerLink>
          )}
          <Chip
            size="small"
            variant="outlined"
            color={COLOR[pr.state]}
            label={MERGE_STATE_LABEL[pr.state]}
          />
          <Typography variant="caption" color="text.secondary">
            for {formatSpan(since)}
          </Typography>
        </Stack>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.5, overflowWrap: 'anywhere' }}
        >
          {pr.reason}
        </Typography>
        {pr.state === 'blocked' && pr.waitsFor.length > 0 && (
          <Typography variant="caption" component="div" sx={{ mt: 0.5 }}>
            Waits for{' '}
            {pr.waitsFor.map((ref, i) => (
              <span key={ref}>
                {i > 0 && ', '}
                {inQueue.has(ref) ? (
                  <Link href={`#${prAnchor(ref)}`}>{ref}</Link>
                ) : (
                  <Box component="span" sx={mono}>
                    {ref}
                  </Box>
                )}
              </span>
            ))}
          </Typography>
        )}
        {pr.ci && <CiState ci={pr.ci} />}
      </Box>
    </Stack>
  )
}

/**
 * The merge queue: one lane per repository, in merge order, with what each
 * blocked PR waits for. Each PR with a ci-local run shows it, each lane's header
 * says what holds it, and the lanes that need a look are listed first.
 */
export function MergeQueuePanel({ queue, now, className }: MergeQueuePanelProps) {
  const notice = mergeModeNotice(queue.mode)
  const clock = Date.parse(now)
  const inQueue = new Set(queue.lanes.flatMap((l) => l.prs.map((p) => p.pr)))
  const stuck = queue.lanes.flatMap((l) =>
    l.hold?.attention ? [{ repo: l.repo, hold: l.hold }] : [],
  )
  return (
    <Stack gap={2} className={className}>
      {notice && <Alert severity="info">{notice}</Alert>}
      {queue.stale && (
        <Alert severity="warning">
          The runner has not reported the queue for over 2 min: the states may not be current.
        </Alert>
      )}
      {!queue.lanes.length && (
        <Alert severity="info">
          No PR of this organisation is waiting to merge. A PR appears here when one of its
          epic&apos;s steps reports it.
        </Alert>
      )}
      {stuck.length > 0 && (
        <Alert severity="warning" data-testid="merge-holds">
          <AlertTitle>
            {stuck.length === 1 ? '1 lane is held up' : `${stuck.length} lanes are held up`}
          </AlertTitle>
          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            {stuck.map(({ repo, hold }) => (
              <li key={repo}>
                <Link href={`#${prAnchor(hold.pr)}`} sx={mono}>
                  {repo.replace(/^[^/]+\//, '')}
                </Link>
                {`: ${hold.label}. ${hold.text}`}
              </li>
            ))}
          </Box>
        </Alert>
      )}
      {queue.lanes.map((lane) => (
        <Paper
          key={lane.repo}
          component="section"
          variant="outlined"
          aria-label={`Merge lane ${lane.repo}`}
        >
          <Stack
            direction="row"
            columnGap={1.5}
            rowGap={0.5}
            alignItems="center"
            flexWrap="wrap"
            sx={{ px: 2, py: 1.5 }}
          >
            <Typography
              component="h2"
              variant="h3"
              sx={mono}
            >{`${lane.repo} · ${lane.prs.length}`}</Typography>
            {lane.hold && (
              <Chip
                size="small"
                data-testid="merge-lane-hold"
                data-hold={lane.hold.kind}
                title={lane.hold.text}
                color={lane.hold.attention ? 'warning' : 'default'}
                variant={lane.hold.attention ? 'filled' : 'outlined'}
                label={lane.hold.label}
              />
            )}
          </Stack>
          <Box component="ol" sx={{ m: 0, p: 0 }}>
            {lane.prs.map((p) => (
              <Row key={p.pr} pr={p} now={clock} inQueue={inQueue} />
            ))}
          </Box>
        </Paper>
      ))}
    </Stack>
  )
}
