import React, { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Box, FormControlLabel, Stack, Switch, Typography } from '@mui/material'

import { MarkdownView } from '../../../components/molecules/MarkdownView'
import { formatDateTime } from '../../format'
import type { SessionTranscriptProps, TranscriptEntryItem } from '../../types/groupC'
import { ToolCallItem } from '../ToolCallItem'
import { DisclosureButton } from '../shared'

export type { SessionTranscriptProps }

const mono = { fontFamily: (t: import('@mui/material').Theme) => t.tokens.font?.mono }

const defaultMarkdown = (text: string): ReactNode => <MarkdownView source={text} />

/** An assistant turn's thinking, folded away under `✻ Thinking`. */
function Thinking({ text }: { text: string[] }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return (
    <Box>
      <DisclosureButton expanded={open} onToggle={() => setOpen(!open)} controls={id}>
        <Typography
          component="span"
          variant="body2"
          color="text.secondary"
          sx={{ fontStyle: 'italic' }}
        >
          ✻ Thinking
        </Typography>
      </DisclosureButton>
      {open && (
        <Typography
          id={id}
          variant="body2"
          color="text.secondary"
          sx={{ pl: 3, whiteSpace: 'pre-wrap', fontStyle: 'italic' }}
        >
          {text.join('\n\n')}
        </Typography>
      )}
    </Box>
  )
}

/** One entry of the transcript (and, for a tool call, the entries inside it). */
function Entry({
  entry,
  markdown,
}: {
  entry: TranscriptEntryItem
  markdown: (text: string) => ReactNode
}) {
  const time = formatDateTime(entry.at)
  switch (entry.kind) {
    case 'user':
      return (
        <Box
          data-kind="user"
          title={time}
          sx={(t) => ({
            px: 1.5,
            py: 1,
            borderRadius: 1,
            bgcolor: t.tokens.surface?.page,
            border: `1px solid ${t.tokens.line?.default}`,
            display: 'flex',
            gap: 1,
            ...(entry.interrupted && { color: t.tokens.status?.wip?.main }),
          })}
        >
          <Box component="span" aria-hidden="true" sx={{ ...mono, color: 'text.secondary' }}>
            &gt;
          </Box>
          <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', minWidth: 0 }}>
            {entry.interrupted ? 'Interrupted by user' : entry.text}
          </Typography>
        </Box>
      )
    case 'assistant':
      return (
        <Stack data-kind="assistant" title={time} gap={0.75}>
          {entry.thinking.length > 0 && <Thinking text={entry.thinking} />}
          {entry.text && (
            <Stack direction="row" gap={1} alignItems="flex-start">
              <Box component="span" aria-hidden="true" sx={{ lineHeight: 1.5 }}>
                ●
              </Box>
              {markdown(entry.text)}
            </Stack>
          )}
        </Stack>
      )
    case 'tool':
      return (
        <Box data-kind="tool" title={time}>
          <ToolCallItem call={entry.call}>
            {entry.call.children.length > 0 &&
              entry.call.children.map((c) => (
                <Entry key={c.sequence} entry={c} markdown={markdown} />
              ))}
          </ToolCallItem>
        </Box>
      )
    case 'system':
      return (
        <Typography
          data-kind="system"
          title={time}
          variant="body2"
          color="text.secondary"
          sx={{ ...mono, fontSize: 12, overflowWrap: 'anywhere' }}
        >
          {entry.label}
          {entry.detail && ` · ${entry.detail}`}
        </Typography>
      )
    case 'notice':
      return (
        <Typography
          data-kind="notice"
          title={time}
          variant="body2"
          sx={(t) => ({ color: t.tokens.status?.review?.main, overflowWrap: 'anywhere' })}
        >
          <Box component="span" aria-hidden="true">
            ↳{' '}
          </Box>
          {entry.text}
        </Typography>
      )
    case 'result':
      return (
        <Stack
          data-kind="result"
          title={time}
          gap={0.5}
          sx={(t) => ({ pt: 1, borderTop: `1px solid ${t.tokens.line?.default}` })}
        >
          <Typography
            variant="body2"
            sx={(t) => ({
              fontFamily: t.tokens.font?.mono,
              fontWeight: 600,
              color: t.tokens.status?.[entry.ok ? 'done' : 'out']?.main,
            })}
          >
            {entry.label}
          </Typography>
          {entry.text && markdown(entry.text)}
        </Stack>
      )
  }
}

/**
 * A session's transcript rendered like Claude Code: user turns, markdown replies (thinking folded
 * away), tool calls collapsed to a one-line result summary with edits shown as diffs, a subagent's
 * calls nested in its Agent call, system notes, deliveries and the final result. While `follow`
 * is on, new entries scroll into view.
 */
export function SessionTranscript({
  entries,
  renderMarkdown = defaultMarkdown,
  className,
}: SessionTranscriptProps) {
  const [follow, setFollow] = useState(true)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = end.current
    if (follow && node && typeof node.scrollIntoView === 'function')
      node.scrollIntoView({ block: 'end' })
  }, [follow, entries.length])
  return (
    <Stack gap={1.5} aria-label="Transcript" role="log" className={className}>
      <FormControlLabel
        sx={{ alignSelf: 'flex-end', mr: 0 }}
        control={
          <Switch size="small" checked={follow} onChange={(e) => setFollow(e.target.checked)} />
        }
        label={<Typography variant="body2">Follow new messages</Typography>}
      />
      {entries.length === 0 && <Typography color="text.secondary">No messages yet.</Typography>}
      {entries.map((e) => (
        <Entry key={e.sequence} entry={e} markdown={renderMarkdown} />
      ))}
      <div ref={end} />
    </Stack>
  )
}
