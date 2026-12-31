import React, { type FormEvent, type ReactNode } from 'react'
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  type DialogProps,
} from '@mui/material'

import { InlineAlert } from '../../atoms/InlineAlert'
import { uiProps } from '../../atoms/Ui'

export interface FormDialogProps {
  open: boolean
  title: ReactNode
  /** The form fields. The frame wraps them in a `<form>`. */
  children?: ReactNode
  submitLabel?: string
  cancelLabel?: string
  /** The submit is running: buttons and Escape are locked, spinner on submit. */
  busy?: boolean
  /** A failure from the last attempt, shown above the actions. */
  error?: string | null
  /** Disables submit without locking cancel, for an invalid or untouched form. */
  submitDisabled?: boolean
  maxWidth?: DialogProps['maxWidth']
  onSubmit: () => void
  onClose: () => void
  /** The element id (`data-ui`); parts are `<ui>.title`, `.body`, `.error`, `.submit`, `.cancel`. */
  ui?: string
}

/** The frame of a dialog with a form: title, body slot, cancel and submit, busy and error. */
export function FormDialog({
  open,
  title,
  children,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  busy = false,
  error,
  submitDisabled = false,
  maxWidth = 'sm',
  onSubmit,
  onClose,
  ui = 'form-dialog',
}: FormDialogProps) {
  const close = () => {
    if (!busy) onClose()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!busy) onSubmit()
  }
  return (
    <Dialog open={open} onClose={close} maxWidth={maxWidth} fullWidth {...uiProps(ui)}>
      <form onSubmit={submit} noValidate>
        <DialogTitle {...uiProps(`${ui}.title`)}>{title}</DialogTitle>
        <DialogContent {...uiProps(`${ui}.body`)}>
          {children}
          {error ? (
            <InlineAlert severity="error" ui={`${ui}.error`} sx={{ mt: 2 }}>
              {error}
            </InlineAlert>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button {...uiProps(`${ui}.cancel`)} onClick={close} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button
            {...uiProps(`${ui}.submit`)}
            type="submit"
            variant="contained"
            disabled={busy || submitDisabled}
            startIcon={
              busy ? <CircularProgress size={16} color="inherit" aria-label="Working" /> : undefined
            }
          >
            {submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
