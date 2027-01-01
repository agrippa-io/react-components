import React, { useState, type KeyboardEvent } from 'react'
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material'

import { SessionActions } from '../../molecules/SessionActions'
import type { SessionComposerProps } from '../../types/groupC'
import { composerMode } from './composerMode'

export type { SessionComposerProps }

/**
 * Talk to a session like Claude Code: a request or a clarification goes in as the session's next
 * user turn. While a turn runs, Send queues it for when the turn ends, and Interrupt and send
 * stops the turn so it goes in at once. ⌘/Ctrl+Enter sends. Below the box: the controls and what
 * is still waiting for the runner, oldest first. The text stays in the box until the service has
 * it. `deniedReason` turns all of it off, saying why.
 */
export function SessionComposer({
  state,
  waiting = [],
  pending = false,
  error = null,
  onDismissError,
  onSend,
  onAction,
  deniedReason = null,
  className,
}: SessionComposerProps) {
  const [text, setText] = useState('')
  const mode = composerMode(state)
  const ordered = [...waiting].sort((a, b) => a.at.localeCompare(b.at))
  const ready = !deniedReason && !mode.disabled && !pending && text.trim().length > 0
  const send = (now: boolean) => {
    if (!ready) return
    onSend(text.trim(), now).then(
      () => setText(''),
      () => {},
    )
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      send(false)
    }
  }
  return (
    <Stack
      component="section"
      aria-label="Composer"
      gap={1.5}
      className={className}
      sx={(t) => ({
        p: 2,
        borderRadius: 1,
        border: `1px solid ${t.tokens.line?.default}`,
        bgcolor: t.tokens.surface?.page,
      })}
    >
      {ordered.length > 0 && (
        <Box component="ul" aria-label="Waiting for the runner" sx={{ m: 0, pl: 2.5 }}>
          {ordered.map((w) => (
            <Typography key={w.key} component="li" variant="body2" color="text.secondary">
              {w.text}{' '}
              <Box component="span" sx={{ fontStyle: 'italic' }}>
                ({w.status})
              </Box>
            </Typography>
          ))}
        </Box>
      )}
      <TextField
        label="Message the session"
        placeholder={mode.disabled ? 'The session has ended' : 'A request or a clarification…'}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={!!deniedReason || Boolean(mode.disabled)}
        multiline
        minRows={2}
        maxRows={12}
        fullWidth
        helperText={deniedReason ?? mode.hint}
        inputProps={{ maxLength: 100_000 }}
      />
      {error && <Alert severity="error" onClose={onDismissError}>{`Not sent: ${error}`}</Alert>}
      <Stack
        direction="row"
        gap={1}
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
      >
        <SessionActions
          state={state}
          pending={pending}
          onAction={onAction}
          deniedReason={deniedReason}
        />
        <Stack direction="row" gap={1} sx={{ ml: 'auto' }}>
          {mode.busy && (
            <Button variant="outlined" color="warning" disabled={!ready} onClick={() => send(true)}>
              Interrupt and send
            </Button>
          )}
          <Button variant="contained" disabled={!ready} onClick={() => send(false)}>
            {mode.busy ? 'Queue' : 'Send'}
          </Button>
        </Stack>
      </Stack>
    </Stack>
  )
}
