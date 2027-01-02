import React, { useId } from 'react'
import { Box, Paper, Stack, Typography } from '@mui/material'

import { TrackerLink, monoFont, statusTone } from '../../molecules/shared'
import type { InputInboxProps } from '../../types'
import { describeOpenCount, groupByEpic, type InboxEpic } from '../inputLogic'
import { InputRequestGroups } from '../InputRequestsPanel'

/** The open count of an epic, in the blocked tone while a session waits on a request. */
function OpenBadge({ open, blocking }: { open: number; blocking: number }) {
  const label = describeOpenCount(open, blocking)
  return (
    <Box
      component="span"
      title={label}
      data-testid="open-inputs-badge"
      data-tone={blocking ? 'blocked' : 'review'}
      sx={(t) => {
        const c = statusTone(t, blocking ? 'blocked' : 'review')
        return {
          display: 'inline-block',
          px: 1,
          py: 0.5,
          borderRadius: 999,
          whiteSpace: 'nowrap',
          textAlign: 'center',
          fontSize: 12,
          fontWeight: 600,
          lineHeight: 1,
          color: c.fg,
          backgroundColor: c.bg,
        }
      }}
    >
      {`${open} open${blocking ? ` · ${blocking} blocking` : ''}`}
    </Box>
  )
}

type EpicRequestsProps = { epic: InboxEpic } & Pick<
  InputInboxProps,
  'onAnswer' | 'pendingId' | 'errors' | 'deniedFor' | 'now'
>

/** One epic's requests: its key linking to the epic page, its open count, then the cards grouped by scope. */
function EpicRequests({ epic, ...props }: EpicRequestsProps) {
  const id = useId()
  return (
    <Paper
      component="section"
      aria-labelledby={id}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        flexWrap="wrap"
      >
        <Typography variant="h2" id={id} sx={{ fontSize: 18, fontWeight: 600 }}>
          <TrackerLink to={epic.epicHref} sx={{ fontFamily: monoFont }}>
            {epic.epicKey}
          </TrackerLink>
        </Typography>
        <OpenBadge open={epic.requests.length} blocking={epic.blocking} />
      </Stack>
      <InputRequestGroups
        requests={epic.requests}
        level="epic"
        ownHeading="On the epic"
        label={`Open input requests in ${epic.epicKey}`}
        {...props}
      />
    </Paper>
  )
}

/**
 * Every open input request for the user across epics: one section per epic, in
 * the order given (the container puts the epic with the most pressing request
 * first). Inside, the cards are grouped by the scope that asked and answered in
 * place; an answered request leaves the inbox.
 */
export function InputInbox({
  requests,
  loading = false,
  error,
  className,
  ...props
}: InputInboxProps) {
  const open = requests.filter((r) => r.state === 'open')
  const epics = groupByEpic(open)
  const blocking = epics.reduce((n, e) => n + e.blocking, 0)
  if (error) {
    return (
      <Typography
        role="alert"
        className={className}
        sx={(t) => ({ color: t.tokens.status?.blocked?.main })}
      >
        Could not load the input requests: {error}
      </Typography>
    )
  }
  if (loading)
    return (
      <Typography variant="caption" className={className}>
        Loading the input requests…
      </Typography>
    )
  if (!epics.length) {
    return (
      <Typography color="text.secondary" className={className}>
        Nothing is waiting on you. Requests from any epic show up here as sessions ask.
      </Typography>
    )
  }
  return (
    <Stack gap={2} data-ui="input-inbox" className={className}>
      <Typography variant="body2" color="text.secondary" aria-live="polite">
        {open.length} open{blocking ? ` · ${blocking} blocking` : ''} across {epics.length} epic
        {epics.length === 1 ? '' : 's'}
      </Typography>
      <Stack gap={2} role="list" aria-label="Epics with open input requests">
        {epics.map((e) => (
          <div role="listitem" key={e.epicKey} aria-label={e.epicKey}>
            <EpicRequests epic={e} {...props} />
          </div>
        ))}
      </Stack>
    </Stack>
  )
}
