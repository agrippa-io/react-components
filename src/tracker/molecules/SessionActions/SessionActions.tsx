import React, { useState } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
  Tooltip,
} from '@mui/material'

import type { SessionActionKind, SessionActionsProps } from '../../types/groupC'
import { sessionActions } from './sessionRules'

export type { SessionActionsProps }

const COLORS: Record<SessionActionKind, 'inherit' | 'warning' | 'error' | 'primary'> = {
  interrupt: 'warning',
  pause: 'inherit',
  resume: 'primary',
  stop: 'error',
  restart: 'primary',
}

const CONFIRM: Partial<Record<SessionActionKind, { title: string; text: string }>> = {
  stop: {
    title: 'Stop this session?',
    text: 'The running turn ends and the session stops for good; its queued messages are dropped. A stopped session can be restarted later.',
  },
  restart: {
    title: 'Restart this session?',
    text: 'The runner starts it again, resuming the same Claude conversation where it can.',
  },
}

/**
 * The session's controls: interrupt the running turn, pause or resume, stop, and restart a
 * failed or stopped session. A control the session's state refuses is disabled with the reason
 * as its tooltip. Stop and restart ask first and take an optional reason.
 */
export function SessionActions({
  state,
  pending = false,
  onAction,
  deniedReason = null,
  className,
}: SessionActionsProps) {
  const [confirming, setConfirming] = useState<SessionActionKind | null>(null)
  const [reason, setReason] = useState('')
  const actions = sessionActions(state)
  if (!actions.length) return null
  const close = () => {
    setConfirming(null)
    setReason('')
  }
  const dialog = confirming && CONFIRM[confirming]
  return (
    <Stack
      direction="row"
      gap={1}
      flexWrap="wrap"
      role="group"
      aria-label="Session controls"
      className={className}
    >
      {actions.map((a) => (
        <Tooltip key={a.kind} title={deniedReason ?? a.disabled ?? ''}>
          <span>
            <Button
              size="small"
              variant="outlined"
              color={COLORS[a.kind]}
              disabled={!!deniedReason || pending || a.disabled !== null}
              onClick={() => (a.confirm ? setConfirming(a.kind) : onAction(a.kind))}
            >
              {a.label}
            </Button>
          </span>
        </Tooltip>
      ))}
      <Dialog open={Boolean(dialog)} onClose={close} aria-labelledby="session-action-title">
        {dialog && (
          <>
            <DialogTitle id="session-action-title">{dialog.title}</DialogTitle>
            <DialogContent>
              <DialogContentText>{dialog.text}</DialogContentText>
              <TextField
                label="Reason (optional)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                fullWidth
                size="small"
                margin="normal"
                inputProps={{ maxLength: 2000 }}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={close}>Cancel</Button>
              <Button
                variant="contained"
                color={COLORS[confirming!] === 'error' ? 'error' : 'primary'}
                onClick={() => {
                  const trimmed = reason.trim()
                  onAction(confirming!, trimmed || undefined)
                  close()
                }}
              >
                {confirming === 'stop' ? 'Stop' : 'Restart'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Stack>
  )
}
