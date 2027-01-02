import React, { useId, useState } from 'react'
import { Box, Stack, Typography } from '@mui/material'

import type { DiffLineItem, ToolCallItemProps } from '../../types/groupC'
import { DisclosureButton } from '../shared'

export type { ToolCallItemProps }

const pre = {
  m: 0,
  p: 1,
  overflow: 'auto',
  maxHeight: 360,
  borderRadius: 1,
  fontSize: 13,
  lineHeight: 1.5,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
} as const

/** A file edit's changed lines: removed in red, added in green, unchanged muted; each line marked. */
function ChangedLines({ lines, label }: { lines: DiffLineItem[]; label: string }) {
  return (
    <Box
      role="figure"
      aria-label={label}
      sx={(t) => ({
        m: 0,
        overflowX: 'auto',
        borderRadius: 1,
        border: `1px solid ${t.tokens.line?.default}`,
        maxHeight: 480,
        overflowY: 'auto',
        fontFamily: t.tokens.font?.mono,
        fontSize: 13,
        lineHeight: 1.5,
      })}
    >
      {lines.map((l, i) => (
        <Box
          key={i}
          data-op={l.op === ' ' ? 'same' : l.op === '+' ? 'add' : 'remove'}
          sx={(t) => ({
            px: 1,
            whiteSpace: 'pre',
            ...(l.op === '+' && {
              bgcolor: t.tokens.status?.done?.background,
              color: t.tokens.status?.done?.main,
            }),
            ...(l.op === '-' && {
              bgcolor: t.tokens.status?.out?.background,
              color: t.tokens.status?.out?.main,
            }),
            ...(l.op === ' ' && { color: 'text.secondary' }),
          })}
        >
          <Box
            component="span"
            aria-hidden="true"
            sx={{ display: 'inline-block', width: '2ch', userSelect: 'none' }}
          >
            {l.op}
          </Box>
          {l.text}
        </Box>
      ))}
    </Box>
  )
}

/**
 * One tool call as Claude Code shows it: `● Name(arg)` and, under it, `⎿` and a one-line summary
 * of its result. Collapsed by default, except a file edit, which opens on its diff. Expanded, it
 * shows the input (or the diff), the whole output and the calls made inside it (`children`).
 */
export function ToolCallItem({ call, children, className }: ToolCallItemProps) {
  const detailId = useId()
  const failed = call.result?.isError === true
  const [expanded, setExpanded] = useState(!!call.diff && !failed)
  const tone = !call.result ? 'wip' : failed ? 'out' : 'done'
  return (
    <Stack gap={0.5} data-tool={call.name} sx={{ minWidth: 0 }} className={className}>
      <DisclosureButton
        expanded={expanded}
        onToggle={() => setExpanded(!expanded)}
        controls={detailId}
      >
        <Box
          component="span"
          aria-hidden="true"
          sx={(t) => ({ color: t.tokens.status?.[tone]?.main })}
        >
          ●
        </Box>
        <Typography
          component="span"
          sx={{ fontFamily: (t) => t.tokens.font?.mono, fontSize: 14, overflowWrap: 'anywhere' }}
        >
          <strong>{call.title}</strong>
          {call.arg && `(${call.arg})`}
        </Typography>
      </DisclosureButton>
      <Typography
        variant="body2"
        sx={(t) => ({
          pl: 3,
          fontFamily: t.tokens.font?.mono,
          fontSize: 13,
          color: failed ? t.tokens.status?.out?.main : 'text.secondary',
          overflowWrap: 'anywhere',
        })}
      >
        <Box component="span" aria-hidden="true">
          ⎿&nbsp;&nbsp;
        </Box>
        {call.summary}
      </Typography>
      {expanded && (
        <Stack id={detailId} gap={1} sx={{ pl: 3, minWidth: 0 }}>
          {call.diff ? (
            <ChangedLines lines={call.diff} label={`Changes to ${call.arg || call.name}`} />
          ) : (
            <Box
              component="pre"
              aria-label="Input"
              sx={(t) => ({
                ...pre,
                bgcolor: t.tokens.surface?.page,
                fontFamily: t.tokens.font?.mono,
              })}
            >
              {call.inputText}
            </Box>
          )}
          {call.result && call.result.text && (
            <Box
              component="pre"
              aria-label="Output"
              sx={(t) => ({
                ...pre,
                bgcolor: t.tokens.surface?.page,
                fontFamily: t.tokens.font?.mono,
                color: failed ? t.tokens.status?.out?.main : 'text.primary',
              })}
            >
              {call.result.text}
            </Box>
          )}
          {children && (
            <Stack
              gap={1.5}
              sx={(t) => ({ borderLeft: `2px solid ${t.tokens.line?.default}`, pl: 1.5 })}
            >
              {children}
            </Stack>
          )}
        </Stack>
      )}
    </Stack>
  )
}
