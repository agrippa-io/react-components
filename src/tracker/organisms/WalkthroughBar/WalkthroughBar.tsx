import React from 'react'
import { Alert, Button, Stack, Typography } from '@mui/material'

import { StatusPill } from '../../../components/atoms/StatusPill'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { TrackerLink, SESSION_STATE_PILL } from '../../molecules/shared'
import type { WalkthroughBarProps } from '../../types/groupC'
import { pillProps } from '../shared'

/**
 * Walk me through it, above a user step's guide. Without a walkthrough: the
 * button, off with the reason when it can't start (no runner online, one
 * already running, which it links, a guide not ready, no operate). With one:
 * its state, a link to its session page and Stop, which ends the session and
 * keeps the progress. Presentational.
 */
export function WalkthroughBar({
  running,
  denial,
  onStart,
  onStop,
  pending = false,
  error = null,
  className,
}: WalkthroughBarProps) {
  return (
    <Stack gap={1} role="group" aria-label="Walkthrough" className={className}>
      {running ? (
        <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Walkthrough
          </Typography>
          <StatusPill {...pillProps(SESSION_STATE_PILL, running.state)} />
          <TrackerLink to={running.href} sx={{ fontSize: 13 }}>
            Open its session page
          </TrackerLink>
          <Button
            size="small"
            variant="outlined"
            color="warning"
            disabled={pending}
            onClick={onStop}
          >
            Stop walkthrough
          </Button>
          <Typography variant="caption" color="text.secondary">
            Stop ends the session; your progress is kept.
          </Typography>
        </Stack>
      ) : (
        <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
          <Button variant="contained" size="small" disabled={pending || !!denial} onClick={onStart}>
            Walk me through it
          </Button>
          <Typography variant="caption" color="text.secondary" data-testid="walkthrough-note">
            {denial ? (
              <>
                <InlineMarkdown source={denial.reason} />
                {denial.sessionHref && (
                  <>
                    {' '}
                    <TrackerLink to={denial.sessionHref}>Open the walkthrough</TrackerLink>
                  </>
                )}
              </>
            ) : (
              'Claude leads you through the guide in a session beside it: it runs the checks, asks what it needs here, and ticks each section.'
            )}
          </Typography>
        </Stack>
      )}
      {error && (
        <Alert severity="error" sx={{ py: 0 }}>
          {error}
        </Alert>
      )}
    </Stack>
  )
}
