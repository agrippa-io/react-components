import React from 'react'
import { Button, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material'

import { TonePill } from '../../../components/atoms/TonePill'
import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { formatDateTime } from '../../format'
import { PILL_SX, TrackerLink, monoFont } from '../../molecules/shared'
import type { InputHistoryItem, InputHistoryListProps, InputKindGroupKey } from '../../types'
import { INPUT_HISTORY_KIND, INPUT_KIND_GROUPS, shortSession } from '../inputLogic'

/** Where the entry went (unless that is this page), the request an answer answered, and the session it was sent to. */
function EntryLinks({ input, hereHref }: { input: InputHistoryItem; hereHref?: string | null }) {
  const parts: React.ReactNode[] = []
  if (input.scope && input.scope.href !== hereHref) {
    parts.push(
      <TrackerLink key="scope" to={input.scope.href}>
        {input.scope.label}
      </TrackerLink>,
    )
  }
  if (input.requestHref)
    parts.push(
      <TrackerLink key="request" to={input.requestHref}>
        request
      </TrackerLink>,
    )
  if (input.sessionId) {
    parts.push(
      <TrackerLink
        key="session"
        to={input.sessionHref ?? '#'}
        title={input.sessionId}
        sx={{ fontFamily: monoFont }}
      >
        session {shortSession(input.sessionId)}
      </TrackerLink>,
    )
  }
  if (!parts.length) return null
  return (
    <Typography variant="caption" color="text.secondary" component="div" aria-label="Links">
      {parts.flatMap((p, i) => (i ? [' · ', p] : [p]))}
    </Typography>
  )
}

/**
 * The input history of a page, kept apart from the open requests: answers,
 * messages, commands and terminal attach / detach, newest first. Chips filter
 * by kind (several at once), a picker by session; each entry links back to
 * the step or stage it went to, the request it answered and the session.
 */
export function InputHistoryList({
  inputs,
  hereHref,
  kinds,
  onKindsChange,
  session,
  sessions,
  onSessionChange,
  onNewer,
  onOlder,
  loading = false,
  error,
  className,
}: InputHistoryListProps) {
  const filtered = kinds.length > 0 || !!session
  const toggle = (g: InputKindGroupKey) =>
    onKindsChange(kinds.includes(g) ? kinds.filter((k) => k !== g) : [...kinds, g])
  return (
    <div data-ui="input-history-list" className={className}>
      <SectionPanel
        title="Input history"
        aside={loading ? 'loading…' : `${inputs.length}${onOlder ? '+' : ''} shown`}
      >
        <Stack
          role="search"
          aria-label="Filter input history"
          direction="row"
          gap={1.5}
          flexWrap="wrap"
          alignItems="center"
        >
          <Stack direction="row" gap={1} role="group" aria-label="Kind" flexWrap="wrap">
            {INPUT_KIND_GROUPS.map((g) => {
              const on = kinds.includes(g.id)
              return (
                <Chip
                  key={g.id}
                  label={g.label}
                  size="small"
                  clickable
                  color={on ? 'primary' : 'default'}
                  variant={on ? 'filled' : 'outlined'}
                  aria-pressed={on}
                  onClick={() => toggle(g.id)}
                />
              )
            })}
          </Stack>
          <TextField
            select
            size="small"
            label="Session"
            value={session ?? ''}
            onChange={(e) => onSessionChange(e.target.value || undefined)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">All sessions</MenuItem>
            {sessions.map((s) => (
              <MenuItem key={s} value={s}>
                {shortSession(s)}
              </MenuItem>
            ))}
          </TextField>
          {filtered && (
            <Button
              size="small"
              onClick={() => {
                onKindsChange([])
                onSessionChange(undefined)
              }}
            >
              Clear filters
            </Button>
          )}
        </Stack>
        {error && (
          <Typography
            variant="body2"
            role="alert"
            sx={(t) => ({ color: t.tokens.status?.blocked?.main })}
          >
            Could not load the input history: {error}
          </Typography>
        )}
        {!error && !inputs.length && !loading && (
          <Typography variant="caption">
            {filtered ? 'Nothing matches these filters.' : 'Nothing answered or sent here yet.'}
          </Typography>
        )}
        {inputs.length > 0 && (
          <Stack
            component="ul"
            aria-label="Input history entries"
            gap={1.25}
            sx={{ m: 0, p: 0, listStyle: 'none' }}
          >
            {inputs.map((i) => (
              <Stack
                component="li"
                key={i.id}
                data-kind={i.kind}
                gap={0.5}
                sx={{
                  borderTop: 1,
                  borderColor: 'divider',
                  pt: 1.25,
                  '&:first-of-type': { borderTop: 0, pt: 0 },
                }}
              >
                <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
                  <TonePill
                    sx={PILL_SX}
                    tone={INPUT_HISTORY_KIND[i.kind].tone}
                    label={INPUT_HISTORY_KIND[i.kind].label}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {formatDateTime(i.createdAt)} · {i.actor}
                  </Typography>
                </Stack>
                {i.valueText && (
                  <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                    {i.valueText}
                  </Typography>
                )}
                {i.text && (
                  <Typography
                    variant="body2"
                    sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                  >
                    {i.text}
                  </Typography>
                )}
                <EntryLinks input={i} hereHref={hereHref} />
              </Stack>
            ))}
          </Stack>
        )}
        {(onNewer || onOlder) && (
          <Stack direction="row" gap={1} justifyContent="flex-end">
            <Button size="small" disabled={!onNewer} onClick={onNewer}>
              Newer
            </Button>
            <Button size="small" disabled={!onOlder} onClick={onOlder}>
              Older
            </Button>
          </Stack>
        )}
      </SectionPanel>
    </div>
  )
}
