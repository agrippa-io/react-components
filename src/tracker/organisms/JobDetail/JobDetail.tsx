import React, { type ReactNode } from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { LinkList } from '../../../components/molecules/LinkList'
import { formatDateTime, formatRunDuration } from '../../format'
import { JOB_STATE_LABEL } from '../../labels'
import { TrackerLink, TrackerStatusPill } from '../../molecules/shared'
import type { JobAttemptItem, JobDetailModel, JobDetailProps, JobLinkItem } from '../../types'
import { LabelPill, mono, tk } from '../shared'

const when = (iso: string | null) => (iso ? <time dateTime={iso}>{formatDateTime(iso)}</time> : '—')

/** The library's `LinkList` item for each link: a missing state is left out, not `null`. */
const linkItems = (links: JobLinkItem[]) =>
  links.map((l) => ({ label: l.label, url: l.url, ...(l.state ? { state: l.state } : {}) }))

/** "12m", or "12m so far" while the attempt is still going (measured to `now`). */
const took = (a: JobAttemptItem, now: number) => {
  if (!a.startedAt) return null
  const end = a.endedAt ? Date.parse(a.endedAt) : now
  return `${formatRunDuration(end - Date.parse(a.startedAt))}${a.endedAt ? '' : ' so far'}`
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack component="section" aria-label={title} gap={0.75}>
      <Typography
        component="h3"
        sx={{
          fontSize: 13,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          color: 'text.secondary',
        }}
      >
        {title}
      </Typography>
      {children}
    </Stack>
  )
}

function Facts({ job }: { job: JobDetailModel }) {
  const rows: [string, ReactNode][] = [
    [
      'Epic',
      <TrackerLink key="epic" to={`/epics/${job.epicKey}`} underline="always">
        {job.epicKey}
      </TrackerLink>,
    ],
    ['Slice', job.sliceKey],
    ['Attempts', String(job.attempts)],
    ['PID', job.pid ?? '—'],
    ['Exit code', job.exitCode ?? '—'],
    ['Started', when(job.startedAt)],
    ['Last heartbeat', when(job.heartbeatAt)],
    ['Finished', when(job.finishedAt)],
  ]
  return (
    <Box
      component="dl"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'max-content minmax(0, 1fr)',
        columnGap: 2,
        rowGap: 0.5,
        m: 0,
        fontSize: 14,
      }}
    >
      {rows.map(([k, v]) => (
        <Box key={k} sx={{ display: 'contents' }}>
          <Box component="dt" sx={{ color: 'text.secondary' }}>
            {k}
          </Box>
          <Box component="dd" sx={{ m: 0, ...mono }}>
            {v}
          </Box>
        </Box>
      ))}
    </Box>
  )
}

function LinkedWork({ job, target }: Pick<JobDetailProps, 'target'> & { job: JobDetailModel }) {
  const { slice, item } = target
  if (job.kind === 'step') {
    if (!item)
      return (
        <Typography variant="body2" color="text.secondary">
          Item {job.itemKey ?? '?'} isn’t in the epic’s report.
        </Typography>
      )
    const prs = item.links.filter((l) => l.kind === 'pr')
    return (
      <Stack gap={0.5}>
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <Typography component="span" sx={{ ...mono, fontWeight: 600 }}>
            <TrackerLink to={`/steps/${job.epicKey}:${item.key}`} underline="hover">
              {item.key}
            </TrackerLink>
          </Typography>
          <Typography component="span">{item.title}</Typography>
          <TrackerStatusPill status={item.status} />
        </Stack>
        {item.result && (
          <Typography variant="body2">
            <InlineMarkdown source={item.result} />
          </Typography>
        )}
        {prs.length ? (
          <LinkList links={linkItems(prs)} />
        ) : (
          <Typography variant="caption" color="text.secondary">
            No PR yet
          </Typography>
        )}
        <LinkList links={linkItems(item.links.filter((l) => l.kind !== 'pr'))} />
      </Stack>
    )
  }
  if (!slice)
    return (
      <Typography variant="body2" color="text.secondary">
        Slice {job.sliceKey} isn’t in the epic’s report.
      </Typography>
    )
  return (
    <Stack gap={0.5}>
      <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
        <Typography component="span" sx={{ ...mono, fontWeight: 600 }}>
          <TrackerLink to={`/stages/${job.epicKey}:${slice.key}`} underline="hover">
            {slice.key}
          </TrackerLink>
        </Typography>
        <Typography component="span">{slice.title}</Typography>
        <TrackerStatusPill status={slice.status} />
      </Stack>
      <Typography variant="caption" color="text.secondary">
        {slice.stepCount} step{slice.stepCount === 1 ? '' : 's'}
      </Typography>
      <LinkList links={linkItems(slice.links)} />
    </Stack>
  )
}

function LogTail({ lines }: { lines: string[] }) {
  if (!lines.length)
    return (
      <Typography variant="body2" color="text.secondary">
        No output yet.
      </Typography>
    )
  return (
    <Box
      component="pre"
      sx={(t) => ({
        ...mono,
        m: 0,
        p: 1.25,
        fontSize: 12,
        lineHeight: 1.5,
        maxHeight: 360,
        overflow: 'auto',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        bgcolor: 'action.hover',
        border: `1px solid ${tk(t).line.default}`,
        borderRadius: 1,
      })}
    >
      {lines.join('\n')}
    </Box>
  )
}

function Attempts({ attempts, now }: { attempts: JobAttemptItem[]; now: number }) {
  if (!attempts.length)
    return (
      <Typography variant="body2" color="text.secondary">
        Not started yet.
      </Typography>
    )
  return (
    <Box component="ol" sx={{ m: 0, p: 0 }}>
      {[...attempts].reverse().map((a) => (
        <Box
          component="li"
          key={a.number}
          aria-label={`Attempt ${a.number}`}
          sx={{ listStyle: 'none', py: 0.75, borderTop: 1, borderColor: 'divider' }}
        >
          <Stack direction="row" gap={1} alignItems="center" justifyContent="space-between">
            <Typography component="span" sx={{ fontWeight: 600, fontSize: 14 }}>
              Attempt {a.number}
            </Typography>
            <LabelPill map={JOB_STATE_LABEL} state={a.state} />
          </Stack>
          <Typography variant="caption" color="text.secondary" display="block">
            {when(a.startedAt)}
            {took(a, now) && ` · ${took(a, now)}`}
            {a.exitCode !== null && ` · exit ${a.exitCode}`}
          </Typography>
          {a.error && (
            <Typography variant="caption" color="error" display="block" sx={mono}>
              {a.error}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  )
}

/**
 * One job of a run, opened from the run graph: its state and facts, the item
 * (or slice) it works on with its PRs, its last log lines and every attempt.
 */
export function JobDetail({ runId, job, attempts, target, now, className }: JobDetailProps) {
  const close = (
    <TrackerLink to={`/runs/${runId}`} underline="always" variant="body2">
      Close
    </TrackerLink>
  )
  if (!job) {
    return (
      <Stack
        component="aside"
        role="complementary"
        aria-label="Job detail"
        gap={1}
        className={className}
      >
        <Typography color="text.secondary">This run has no such job.</Typography>
        {close}
      </Stack>
    )
  }
  return (
    <Stack
      component="aside"
      role="complementary"
      aria-label="Job detail"
      gap={2}
      className={className}
      sx={(t) => ({
        bgcolor: 'background.paper',
        border: `1px solid ${tk(t).line.default}`,
        borderRadius: 2,
        p: 2,
      })}
    >
      <Stack direction="row" gap={1} alignItems="center" justifyContent="space-between">
        <Typography component="h2" sx={{ ...mono, fontSize: 18, fontWeight: 600 }}>
          {job.name}
        </Typography>
        <Stack direction="row" gap={1.5} alignItems="center">
          <LabelPill map={JOB_STATE_LABEL} state={job.state} />
          {close}
        </Stack>
      </Stack>
      {job.state === 'failed' && job.error && (
        <Typography color="error" sx={{ ...mono, fontSize: 14 }}>
          {job.error}
        </Typography>
      )}
      <Section title={job.kind === 'step' ? 'Item' : 'Slice'}>
        <LinkedWork job={job} target={target} />
      </Section>
      <Section title="Log tail">
        <LogTail lines={job.lastLog} />
      </Section>
      <Section title="Attempts">
        <Attempts attempts={attempts} now={Date.parse(now)} />
      </Section>
      <Section title="Details">
        <Facts job={job} />
      </Section>
    </Stack>
  )
}
