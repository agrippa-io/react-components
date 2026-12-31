import React, { type FormEvent, type ReactNode } from 'react'
import { Box, Button, CircularProgress, Drawer, Stack, Typography } from '@mui/material'

import { InlineAlert } from '../../atoms/InlineAlert'
import { uiProps } from '../../atoms/Ui'

export interface FormDrawerProps {
  open: boolean
  title: ReactNode
  /** The form fields. The frame wraps them in a `<form>`. */
  children?: ReactNode
  submitLabel?: string
  cancelLabel?: string
  /** The submit is running: buttons and closing are locked, spinner on submit. */
  busy?: boolean
  /** A failure from the last attempt, shown above the actions. */
  error?: string | null
  submitDisabled?: boolean
  /** Drawer width in pixels from the `sm` breakpoint up; full width below it. */
  width?: number
  anchor?: 'left' | 'right'
  onSubmit: () => void
  onClose: () => void
  /** The element id (`data-ui`); parts are `<ui>.title`, `.body`, `.error`, `.submit`, `.cancel`. */
  ui?: string
}

/** The frame of a side drawer with a form: title, scrolling body slot, cancel and submit, busy and error. */
export function FormDrawer({
  open,
  title,
  children,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  busy = false,
  error,
  submitDisabled = false,
  width = 420,
  anchor = 'right',
  onSubmit,
  onClose,
  ui = 'form-drawer',
}: FormDrawerProps) {
  const close = () => {
    if (!busy) onClose()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!busy) onSubmit()
  }
  return (
    <Drawer
      anchor={anchor}
      open={open}
      onClose={close}
      slotProps={{ paper: { sx: { width: { xs: '100%', sm: width } } } }}
      {...uiProps(ui)}
    >
      <Box
        component="form"
        onSubmit={submit}
        noValidate
        sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}
      >
        <Typography variant="h2" sx={{ mb: 3 }} {...uiProps(`${ui}.title`)}>
          {title}
        </Typography>
        <Box sx={{ flex: 1, overflowY: 'auto' }} {...uiProps(`${ui}.body`)}>
          {children}
        </Box>
        {error ? (
          <InlineAlert severity="error" ui={`${ui}.error`} sx={{ mt: 2 }}>
            {error}
          </InlineAlert>
        ) : null}
        <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ mt: 3 }}>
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
        </Stack>
      </Box>
    </Drawer>
  )
}
