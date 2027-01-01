import React from 'react'
import { Box, Stack, Typography } from '@mui/material'

import { SectionPanel } from '../../../components/molecules/SectionPanel'
import { formatDateTime, since } from '../../format'
import { SESSION_STATE_PILL, TrackerLink } from '../../molecules/shared'
import type { SessionNodeItem, SessionStateKey, SessionsPanelProps } from '../../types/groupC'
import { SessionStatePill } from '../shared'

export type { SessionsPanelProps }

const mono = { fontFamily: (t: import('@mui/material').Theme) => t.tokens.font?.mono }

/** The scope's name, linking to its page unless the panel is on it. */
function NodeLabel({ node }: { node: SessionNodeItem }) {
  const sx = { ...mono, fontWeight: 600 }
  if (!node.href)
    return (
      <Box component="span" sx={sx}>
        {node.name}
      </Box>
    )
  return (
    <TrackerLink to={node.href} sx={sx}>
      {node.name}
    </TrackerLink>
  )
}

/** "1 earlier session: Failed" / "2 earlier sessions: Stopped, Failed". */
const earlierText = (earlier: SessionStateKey[]) =>
  `${earlier.length} earlier session${earlier.length === 1 ? '' : 's'}: ${earlier
    .map((s) => SESSION_STATE_PILL[s].label)
    .join(', ')}`

/** One scope's row: its name, its current session's state, model, cost, turns and last activity, and its earlier attempts. */
function NodeRow({ node, now }: { node: SessionNodeItem; now: number }) {
  const s = node.current
  return (
    <Stack gap={0.25} data-context={node.context || undefined}>
      <Stack direction="row" gap={1.25} alignItems="center" flexWrap="wrap">
        <NodeLabel node={node} />
        {s ? (
          <SessionStatePill state={s.state} />
        ) : (
          <Typography variant="caption" color="text.secondary">
            No session
          </Typography>
        )}
        {s && (
          <Typography
            variant="caption"
            color="text.secondary"
            component="span"
            sx={{ display: 'inline-flex', gap: 1.25, flexWrap: 'wrap' }}
          >
            <Box
              component="span"
              sx={mono}
              title={s.model ?? undefined}
              aria-label={`Model ${s.model ?? 'not known'}`}
            >
              {s.modelText}
            </Box>
            <span aria-label={`Cost ${s.costText}`}>{s.costText}</span>
            <span>
              {s.turns} turn{s.turns === 1 ? '' : 's'}
            </span>
            <time dateTime={s.lastActivityAt} title={formatDateTime(s.lastActivityAt)}>
              active {since(s.lastActivityAt, now)}
            </time>
            <TrackerLink
              to={s.transcriptHref}
              aria-label={`Transcript of the ${node.name.toLowerCase()} session`}
            >
              transcript
            </TrackerLink>
          </Typography>
        )}
      </Stack>
      {s?.stateReason && (
        <Typography variant="caption" color="text.secondary" sx={{ maxWidth: '76ch' }}>
          {s.stateReason}
        </Typography>
      )}
      {node.earlier.length > 0 && (
        <Typography variant="caption" color="text.secondary">
          {earlierText(node.earlier)}
        </Typography>
      )}
    </Stack>
  )
}

/** A node and, indented under it, its children. */
function Branch({ node, now }: { node: SessionNodeItem; now: number }) {
  return (
    <Stack component="li" gap={1} aria-label={node.name} sx={{ listStyle: 'none' }}>
      <NodeRow node={node} now={now} />
      {node.children.length > 0 && (
        <Stack
          component="ul"
          gap={1}
          aria-label={`Sessions under ${node.name}`}
          sx={(t) => ({ m: 0, pl: 2, borderLeft: `1px solid ${t.palette.divider}` })}
        >
          {node.children.map((c) => (
            <Branch key={c.key} node={c} now={now} />
          ))}
        </Stack>
      )}
    </Stack>
  )
}

/**
 * The Claude sessions of an epic, a stage or a step, as an epic → stage → step tree: each scope's
 * current session with its state, model, cost, turns and last activity, and a count of its earlier
 * attempts. The scope the panel is on has no link (`href` null).
 */
export function SessionsPanel({
  tree,
  headline,
  now = Date.now(),
  loading = false,
  error,
  className,
}: SessionsPanelProps) {
  const aside = loading ? 'loading…' : tree ? headline : undefined
  return (
    <Box id="sessions" className={className} sx={{ scrollMarginTop: 80 }}>
      <SectionPanel title="Sessions" aside={aside}>
        {error && (
          <Typography
            variant="body2"
            role="alert"
            sx={(t) => ({ color: t.tokens.status?.blocked?.main })}
          >
            Could not load the sessions: {error}
          </Typography>
        )}
        {!error && !loading && !tree && (
          <Typography variant="caption">No Claude session has worked here yet.</Typography>
        )}
        {tree && (
          <Stack component="ul" gap={1} aria-label="Session tree" sx={{ m: 0, p: 0 }}>
            <Branch node={tree} now={now} />
          </Stack>
        )}
      </SectionPanel>
    </Box>
  )
}
