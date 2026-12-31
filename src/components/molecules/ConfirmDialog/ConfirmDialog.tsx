import React, { useEffect, useState, type ReactNode } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  /** The question or the consequence. */
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  confirmColor?: 'error' | 'primary' | 'warning'
  /** When set, the user must type this exact text before confirm is enabled. */
  confirmationText?: string
  /** The action is running: both buttons are locked and Escape is ignored. */
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
  /** The element id (`data-ui`); parts are `<ui>.title`, `.message`, `.typed`, `.confirm`, `.cancel`. */
  ui?: string
}

/** A yes-or-no dialog, optionally with a typed confirmation for destructive actions. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  confirmColor = 'error',
  confirmationText,
  loading = false,
  onConfirm,
  onClose,
  ui = 'confirm-dialog',
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState('')
  useEffect(() => {
    if (open) setTyped('')
  }, [open])

  const canConfirm = !confirmationText || typed === confirmationText
  const close = () => {
    if (!loading) onClose()
  }

  return (
    <Dialog open={open} onClose={close} maxWidth="xs" fullWidth {...uiProps(ui)}>
      <DialogTitle {...uiProps(`${ui}.title`)}>{title}</DialogTitle>
      <DialogContent>
        {description ? (
          <DialogContentText
            component="div"
            sx={{ mb: confirmationText ? 2 : 0 }}
            {...uiProps(`${ui}.message`)}
          >
            {description}
          </DialogContentText>
        ) : null}
        {confirmationText ? (
          <TextField
            {...uiProps(`${ui}.typed`)}
            autoFocus
            fullWidth
            size="small"
            autoComplete="off"
            label={`Type “${confirmationText}” to confirm`}
            value={typed}
            disabled={loading}
            onChange={(e) => setTyped(e.target.value)}
          />
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button {...uiProps(`${ui}.cancel`)} onClick={close} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          {...uiProps(`${ui}.confirm`)}
          onClick={onConfirm}
          color={confirmColor}
          variant="contained"
          disabled={!canConfirm || loading}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
