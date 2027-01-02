import React, { type ReactNode } from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { Eyebrow } from '../../../components/atoms/Eyebrow'
import { formatDateTime } from '../../format'
import { TrackerLink } from '../../molecules/shared'
import type { SessionHeaderProps } from '../../types/groupC'
import { SessionStatePill } from '../shared'

export type { SessionHeaderProps }

const mono = {
  fontFamily: (t: import('@mui/material').Theme) => t.tokens.font?.mono,
  fontSize: 13,
  overflowWrap: 'anywhere',
} as const

const LIVE_LABEL = { connecting: 'Connecting…', live: 'Live', offline: 'Reconnecting…' } as const

/** A label and its value in the session's facts list. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={{ display: 'contents' }}>
      <Typography component="dt" variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography component="dd" variant="body2" sx={{ m: 0, minWidth: 0 }}>
        {children}
      </Typography>
    </Box>
  )
}

const Time = ({ iso }: { iso: string }) => <time dateTime={iso}>{formatDateTime(iso)}</time>

/**
 * The top of the session page: what the session works for (a link to its epic, stage or step),
 * its state and why, whether the page is live, and its model, cost, tokens, turns, times, working
 * directory, the session that coordinates it and the ones it coordinates.
 */
export function SessionHeader({ session, live, liveIndicator, className }: SessionHeaderProps) {
  return (
    <Stack gap={2} className={className}>
      <Stack gap={1}>
        <Eyebrow>
          <TrackerLink to={session.scope.href}>{session.scope.label}</TrackerLink>
          {' · '}
          {session.epicKey}
        </Eyebrow>
        <Typography variant="h1">{session.title}</Typography>
      </Stack>
      <Stack direction="row" gap={2} alignItems="center" flexWrap="wrap">
        <SessionStatePill state={session.state} />
        {session.stateReason && (
          <Typography variant="body2" color="text.secondary">
            {session.stateReason}
          </Typography>
        )}
        {liveIndicator ?? (
          <Typography variant="caption" role="status" aria-live="polite">
            {LIVE_LABEL[live]}
          </Typography>
        )}
      </Stack>
      <Box
        component="dl"
        sx={{
          m: 0,
          display: 'grid',
          gridTemplateColumns: 'max-content minmax(0, 1fr)',
          columnGap: 2,
          rowGap: 0.5,
        }}
      >
        <Fact label="Model">
          <Box component="span" sx={mono}>
            {session.model ?? 'default'}
          </Box>
        </Fact>
        <Fact label="Cost">
          {session.costText} · {session.turns} turns · {session.inputTokensText} in /{' '}
          {session.outputTokensText} out
          {session.cachedTokensText && ` · ${session.cachedTokensText} cached`}
        </Fact>
        <Fact label="Started">
          {session.startedAt ? <Time iso={session.startedAt} /> : 'not yet'}
        </Fact>
        {session.lastActivityAt && (
          <Fact label="Last activity">
            <Time iso={session.lastActivityAt} />
          </Fact>
        )}
        {session.endedAt && (
          <Fact label="Ended">
            <Time iso={session.endedAt} />
          </Fact>
        )}
        {session.cwd && (
          <Fact label="Directory">
            <Box component="span" sx={mono}>
              {session.cwd}
            </Box>
          </Fact>
        )}
        {session.claudeSessionId && (
          <Fact label="Claude session">
            <Box component="span" sx={mono}>
              {session.claudeSessionId}
            </Box>
          </Fact>
        )}
        {session.parent && (
          <Fact label="Coordinated by">
            <TrackerLink to={session.parent.href} sx={mono}>
              {session.parent.id.slice(0, 8)}
            </TrackerLink>
          </Fact>
        )}
        {session.children.length > 0 && (
          <Fact label="Coordinates">
            <Stack component="span" direction="row" gap={1.5} flexWrap="wrap">
              {session.children.map((c) => (
                <Stack key={c.id} component="span" direction="row" gap={0.75} alignItems="center">
                  <TrackerLink to={c.href}>{c.title}</TrackerLink>
                  <SessionStatePill state={c.state} />
                </Stack>
              ))}
            </Stack>
          </Fact>
        )}
      </Box>
    </Stack>
  )
}
