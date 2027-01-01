import React, { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Tooltip,
} from '@mui/material'

import { DeniedNote } from '../../../components/atoms/DeniedNote/DeniedNote'
import type { RunActionKey, RunControlsProps } from '../../types/groupB'

export type { RunControlsProps }

const LABEL: Record<RunActionKey, string> = {
  start: 'Start',
  stop: 'Stop',
  restart: 'Restart',
  terminate: 'Terminate',
}

const HINT: Record<RunActionKey, string> = {
  start:
    "Resume the run's paused sessions, or start a new autopilot run of the epic once this one is complete.",
  stop: "Pause the run's live sessions. Start resumes them.",
  restart:
    "Restart each failed or stopped session: it diagnoses the failure, updates the step's plan in the tracker and re-attempts the step.",
  terminate: 'Stop every open session of the run, the epic session last. This ends the run.',
}

/** Asked before these run: they can't be undone from here. */
const CONFIRM: Partial<Record<RunActionKey, { title: string; text: string }>> = {
  restart: {
    title: 'Restart the failed sessions?',
    text: 'Each failed or stopped session of this run is restarted and told to diagnose the failure, update its plan in the tracker and try the step again.',
  },
  terminate: {
    title: 'Terminate this run?',
    text: 'Every open session of the run is stopped, the epic session last, and the run ends. Restart can pick the stopped sessions back up later.',
  },
}

const ACTIONS: RunActionKey[] = ['start', 'stop', 'restart', 'terminate']

/**
 * Start / Stop / Restart / Terminate for a run. `available` says which apply
 * now (the rest are disabled, with why on hover); Restart and Terminate ask
 * first. `error` is the last control's failure. `deniedReason`: the user may
 * not operate the epic, so every control is off and the note under them says why.
 */
export function RunControls({
  available,
  pending = false,
  error,
  onAction,
  onDismissError,
  deniedReason = null,
  className,
}: RunControlsProps) {
  const [asking, setAsking] = useState<RunActionKey | null>(null)
  const act = (a: RunActionKey) => (CONFIRM[a] ? setAsking(a) : onAction(a))
  const confirm = asking && CONFIRM[asking]
  return (
    <Stack gap={1} className={className}>
      <Stack direction="row" gap={1} flexWrap="wrap" role="group" aria-label="Run controls">
        {ACTIONS.map((a) => (
          <Tooltip key={a} title={HINT[a]} enterDelay={400}>
            <span>
              <Button
                size="small"
                variant={a === 'start' ? 'contained' : 'outlined'}
                color={a === 'terminate' ? 'error' : 'primary'}
                disabled={!!deniedReason || !available[a] || pending}
                onClick={() => act(a)}
              >
                {LABEL[a]}
              </Button>
            </span>
          </Tooltip>
        ))}
      </Stack>
      <DeniedNote reason={deniedReason} />
      {error && (
        <Alert severity="error" onClose={onDismissError}>
          {error}
        </Alert>
      )}
      <Dialog
        open={!!confirm}
        onClose={() => setAsking(null)}
        aria-labelledby="run-control-confirm"
      >
        {confirm && (
          <>
            <DialogTitle id="run-control-confirm">{confirm.title}</DialogTitle>
            <DialogContent>
              <DialogContentText>{confirm.text}</DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setAsking(null)}>Cancel</Button>
              <Button
                variant="contained"
                color={asking === 'terminate' ? 'error' : 'primary'}
                onClick={() => {
                  onAction(asking!)
                  setAsking(null)
                }}
              >
                {LABEL[asking!]}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Stack>
  )
}
