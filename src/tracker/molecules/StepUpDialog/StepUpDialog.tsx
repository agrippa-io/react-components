import React from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'

import type { StepUpDialogProps } from '../../types/groupC'

/**
 * Asks the person to sign in again before a terminal opens: terminals need a
 * sign-in within the last 10 minutes. "Sign in again" leaves for the platform's
 * sign-in (with MFA where the org requires it) and comes back to the same page,
 * where the terminal reconnects on its own. `again` says the last sign-in
 * still wasn't recent enough.
 */
export function StepUpDialog({
  open,
  terminal,
  again = false,
  onSignIn,
  onCancel,
  className,
}: StepUpDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      className={className}
      aria-labelledby="step-up-title"
      aria-describedby="step-up-text"
    >
      <DialogTitle id="step-up-title">Sign in again to open the terminal</DialogTitle>
      <DialogContent>
        <DialogContentText id="step-up-text">
          {again ? "The tracker still doesn't see a recent sign-in. " : ''}A terminal runs commands
          on the session&apos;s runner, so the {terminal} terminal needs a sign-in within the last
          10 minutes, with your second factor if your organization asks for one. You&apos;ll come
          straight back here and the terminal reconnects on its own.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="contained" onClick={onSignIn} autoFocus>
          Sign in again
        </Button>
      </DialogActions>
    </Dialog>
  )
}
