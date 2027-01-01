import React, { useEffect, useState } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'

import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { TrackerLink, monoFont } from '../../molecules/shared'
import type { InputRequestsLevel, InputRequestsPanelProps } from '../../types'
import { InputRequestCard } from '../InputRequestCard'
import {
  INPUT_REQUESTS_ANCHOR,
  groupByScope,
  inputRequestAnchor,
  type InputRequestGroup,
} from '../inputLogic'

/** The group of the page's own scope (on a step page, every request is the step's own). */
const isOwn = (g: InputRequestGroup, level: InputRequestsLevel) =>
  level === 'epic' ? !g.sliceKey && !g.itemKey : level === 'stage' ? !g.itemKey : true

function GroupHeading({
  group,
  level,
  ownHeading,
}: {
  group: InputRequestGroup
  level: InputRequestsLevel
  ownHeading?: string
}) {
  const n = group.requests.length
  const link = group.itemKey ? (
    <TrackerLink to={group.stepHref ?? '#'} sx={{ fontFamily: monoFont }}>
      Step {group.itemKey}
    </TrackerLink>
  ) : (
    <TrackerLink to={group.stageHref ?? '#'} sx={{ fontFamily: monoFont }}>
      Stage {group.sliceKey}
    </TrackerLink>
  )
  return (
    <Typography variant="body2" component="h4" sx={{ fontWeight: 600 }}>
      {isOwn(group, level) ? (ownHeading ?? `On this ${level}`) : link}
      <Typography component="span" variant="caption" color="text.secondary">
        {' '}
        · {n}
      </Typography>
    </Typography>
  )
}

export interface InputRequestGroupsProps extends Omit<
  InputRequestsPanelProps,
  'requests' | 'loading' | 'error' | 'title' | 'highlightId' | 'className'
> {
  /** Requests in the order to show them; grouped by scope, each group keeping it. */
  requests: InputRequestsPanelProps['requests']
  /** The list's accessible name. */
  label: string
  /** The heading of the page's own group, instead of "On this <level>". */
  ownHeading?: string
}

/** Cards grouped by scope; headings only when there is more than the page's own group. The panel's body, and the inbox's for each epic. */
export function InputRequestGroups({
  requests,
  label,
  ownHeading,
  level,
  onAnswer,
  pendingId,
  errors,
  deniedFor,
  now,
}: InputRequestGroupsProps) {
  const groups = groupByScope(requests)
  const headed = groups.length > 1 || (groups.length === 1 && !isOwn(groups[0]!, level))
  return (
    <Stack gap={2} role="list" aria-label={label}>
      {groups.map((g) => (
        <Stack
          key={g.key}
          gap={1.25}
          role="listitem"
          aria-label={g.itemKey ? `Step ${g.itemKey}` : g.sliceKey ? `Stage ${g.sliceKey}` : 'Epic'}
        >
          {headed && <GroupHeading group={g} level={level} ownHeading={ownHeading} />}
          {g.requests.map((r) => (
            <Box key={r.id} id={inputRequestAnchor(r.id)} sx={{ scrollMarginTop: 80 }}>
              <InputRequestCard
                request={r}
                onAnswer={(body) => onAnswer(r.id, body)}
                pending={pendingId === r.id}
                error={errors?.[r.id] ?? null}
                deniedReason={deniedFor?.(r) ?? null}
                now={now}
              />
            </Box>
          ))}
        </Stack>
      ))}
    </Stack>
  )
}

/**
 * The input requests of an epic, a stage or a step, rolled up over the scopes
 * inside it and grouped by the scope that asked. The container passes them
 * ordered (open first: the blocking, then the urgent, then the longest
 * waiting). Closed requests sit behind a toggle, which starts open when
 * `highlightId` names one of them.
 */
export function InputRequestsPanel({
  requests,
  loading = false,
  error,
  title = 'Input requests',
  highlightId,
  className,
  ...props
}: InputRequestsPanelProps) {
  const open = requests.filter((r) => r.state === 'open')
  const closed = requests.filter((r) => r.state !== 'open')
  const blocking = open.filter((r) => r.blocking).length
  const [showClosed, setShowClosed] = useState(false)
  const target = !!highlightId && closed.some((r) => r.id === highlightId)
  useEffect(() => {
    if (target) setShowClosed(true)
  }, [target])
  const aside = loading
    ? 'loading…'
    : `${open.length} open${blocking ? ` · ${blocking} blocking` : ''}`
  return (
    <Box
      id={INPUT_REQUESTS_ANCHOR}
      data-ui="input-requests-panel"
      className={className}
      sx={{ scrollMarginTop: 80 }}
    >
      <SectionPanel title={title} aside={aside}>
        {error && (
          <Typography
            variant="body2"
            role="alert"
            sx={(t) => ({ color: t.tokens.status?.blocked?.main })}
          >
            Could not load the input requests: {error}
          </Typography>
        )}
        {!error && !loading && !open.length && (
          <Typography variant="caption">Nothing is waiting on you here.</Typography>
        )}
        {open.length > 0 && (
          <InputRequestGroups requests={open} label="Open input requests" {...props} />
        )}
        {closed.length > 0 && (
          <>
            <Box>
              <Button
                size="small"
                aria-expanded={showClosed}
                onClick={() => setShowClosed((s) => !s)}
              >
                {showClosed ? `Hide ${closed.length} closed` : `Show ${closed.length} closed`}
              </Button>
            </Box>
            {showClosed && (
              <InputRequestGroups requests={closed} label="Closed input requests" {...props} />
            )}
          </>
        )}
      </SectionPanel>
    </Box>
  )
}
