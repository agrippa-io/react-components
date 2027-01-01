import React from 'react'
import { LinearProgress, Paper, Stack, Typography } from '@mui/material'

import { AppLink } from '../../../components/atoms/AppLink'
import { formatDateTime, proposalProgressPercent, proposalProgressText } from '../../format'
import { scoreTone } from '../../labels'
import type { ProposalCardProps, ProposalProgressBarProps } from '../../types'

/** A running proposal's bar and what it is doing; determinate once there is a count. */
export function ProposalProgressBar({ progress, label, className }: ProposalProgressBarProps) {
  const percent = proposalProgressPercent(progress)
  const text = proposalProgressText(progress)
  return (
    <Stack gap={0.75} className={className}>
      <LinearProgress
        variant={percent === null ? 'indeterminate' : 'determinate'}
        value={percent ?? undefined}
        aria-label={label}
        aria-valuetext={percent === null ? text : `${percent}%, ${text}`}
      />
      <Typography
        variant="caption"
        color="text.secondary"
        aria-live="polite"
        sx={{ fontFamily: (t) => t.tokens.font?.mono, overflowWrap: 'anywhere' }}
      >
        {text}
      </Typography>
    </Stack>
  )
}

/**
 * One proposal in the list: title (links to it), when, and then by status: a progress bar
 * while it is being generated, the error when it failed, or its score, summary and
 * recommendation counts.
 */
export function ProposalCard({ proposal, className }: ProposalCardProps) {
  const headingId = `proposal-${proposal.id}`
  const { title, status, score } = proposal
  const when =
    status === 'running' ? proposal.createdAt : (proposal.finishedAt ?? proposal.createdAt)
  return (
    <Paper
      component="article"
      data-ui="proposal-card"
      className={className}
      aria-labelledby={headingId}
      aria-busy={status === 'running'}
      sx={(t) => ({
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        ...(status === 'failed' && { borderLeft: `4px solid ${t.palette.error.main}` }),
      })}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        gap={2}
        flexWrap="wrap"
      >
        <Stack gap={0.5} sx={{ minWidth: 0 }}>
          <AppLink
            to={`/proposals/${proposal.id}`}
            id={headingId}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <Typography variant="h3" component="span">
              {title}
            </Typography>
          </AppLink>
          <Typography variant="caption" sx={{ fontFamily: (t) => t.tokens.font?.mono }}>
            {status === 'running' ? 'started' : status === 'failed' ? 'failed' : 'generated'}{' '}
            {formatDateTime(when)}
          </Typography>
        </Stack>
        {status === 'done' && score !== null && (
          <Typography
            variant="h3"
            component="span"
            aria-label={`Score ${score}%`}
            sx={(t) => ({
              color: t.tokens.status?.[scoreTone(score)]?.main,
              fontVariantNumeric: 'tabular-nums',
            })}
          >
            {score}%
          </Typography>
        )}
        {status === 'running' && (
          <Typography variant="subtitle2" component="span" color="primary">
            Generating…
          </Typography>
        )}
        {status === 'failed' && (
          <Typography variant="subtitle2" component="span" color="error">
            Failed
          </Typography>
        )}
      </Stack>
      {status === 'running' && (
        <ProposalProgressBar progress={proposal.progress} label={`Generating ${title}`} />
      )}
      {status === 'failed' && (
        <Typography variant="body2" color="error" sx={{ maxWidth: '72ch' }}>
          {proposal.error ?? 'Generation failed.'}
        </Typography>
      )}
      {status === 'done' && (
        <>
          <Typography variant="body2" sx={{ maxWidth: '72ch' }}>
            {proposal.summary}
          </Typography>
          {proposal.recommendations && (
            <Typography variant="caption" color="text.secondary">
              {proposal.recommendations.total} recommendations · {proposal.recommendations.high}{' '}
              high priority
            </Typography>
          )}
        </>
      )}
    </Paper>
  )
}
