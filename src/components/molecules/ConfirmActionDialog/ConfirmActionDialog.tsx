import React, { useEffect, useId, useState, type ReactNode } from 'react'
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from '@mui/material'

import { InlineAlert } from '../../atoms/InlineAlert'
import { uiProps } from '../../atoms/Ui'

export interface TypedConfirmation {
  /** The exact text the user must type (an invoice number, an amount). */
  value: string
  /** What the value is, for the field label: "the invoice number". */
  name?: string
}

export interface ConfirmActionDialogProps {
  open: boolean
  title: string
  /** What happens when the user confirms, stated plainly. */
  effect: ReactNode
  confirmLabel: string
  confirmColor?: 'error' | 'primary' | 'warning'
  /** When set, confirm stays disabled until the field matches exactly. */
  typedConfirmation?: TypedConfirmation
  /** The action is running: buttons locked, Escape ignored, spinner on confirm. */
  loading?: boolean
  /** A failure from the last attempt, shown in the dialog so it can be retried. */
  error?: string | null
  onConfirm: () => void
  onClose: () => void
  /** The element id (`data-ui`); parts are `<ui>.title`, `.message`, `.typed`, `.error`, `.confirm`, `.cancel`. */
  ui?: string
}

/** Confirmation for an operational action: states its effect, can require a typed value, shows busy and error. */
export function ConfirmActionDialog({
  open,
  title,
  effect,
  confirmLabel,
  confirmColor = 'primary',
  typedConfirmation,
  loading = false,
  error,
  onConfirm,
  onClose,
  ui = 'confirm-action-dialog',
}: ConfirmActionDialogProps) {
  const [typed, setTyped] = useState('')
  const titleId = useId()
  const effectId = useId()
  useEffect(() => {
    if (open) setTyped('')
  }, [open])

  const canConfirm = !typedConfirmation || typed === typedConfirmation.value
  const close = () => {
    if (!loading) onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={effectId}
      {...uiProps(ui)}
    >
      <DialogTitle id={titleId} {...uiProps(`${ui}.title`)}>
        {title}
      </DialogTitle>
      <DialogContent>
        <DialogContentText
          id={effectId}
          component="div"
          sx={{ mb: typedConfirmation || error ? 2 : 0 }}
          {...uiProps(`${ui}.message`)}
        >
          {effect}
        </DialogContentText>
        {typedConfirmation ? (
          <TextField
            {...uiProps(`${ui}.typed`)}
            autoFocus
            fullWidth
            size="small"
            autoComplete="off"
            label={`Type ${typedConfirmation.name ? `${typedConfirmation.name} ` : ''}“${typedConfirmation.value}” to confirm`}
            value={typed}
            disabled={loading}
            onChange={(e) => setTyped(e.target.value)}
          />
        ) : null}
        {error ? (
          <InlineAlert severity="error" ui={`${ui}.error`} sx={{ mt: typedConfirmation ? 2 : 0 }}>
            {error}
          </InlineAlert>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button {...uiProps(`${ui}.cancel`)} onClick={close} disabled={loading}>
          Cancel
        </Button>
        <Button
          {...uiProps(`${ui}.confirm`)}
          onClick={onConfirm}
          color={confirmColor}
          variant="contained"
          disabled={!canConfirm || loading}
          startIcon={
            loading ? (
              <CircularProgress size={16} color="inherit" aria-label="Working" />
            ) : undefined
          }
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
