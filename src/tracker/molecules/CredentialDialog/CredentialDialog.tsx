import React, { useState, type FormEvent } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material'

import type { CredentialDialogProps, CredentialPutModel } from '../../types/groupC'

/**
 * Connect or replace one provider's credential. The value goes straight to
 * `onSave` and is never shown again: the field is a password field with
 * autofill off, and it lives only in this dialog's state, so closing it drops
 * the value. Mount it only while open (keyed per provider). A blank label
 * leaves the stored one; clearing the label sends `null`.
 */
export function CredentialDialog({
  provider,
  ownerText,
  current = null,
  pending = false,
  error = null,
  onSave,
  onCancel,
  className,
}: CredentialDialogProps) {
  const [value, setValue] = useState('')
  const [label, setLabel] = useState(current?.label ?? '')
  const titleId = `credential-${provider.key}-title`
  const submit = (e: FormEvent) => {
    // Save is off while the value is empty, and a form whose submit button is disabled doesn't submit on Enter.
    e.preventDefault()
    const trimmed = label.trim()
    // Unchanged: leave the label out (the service keeps it); emptied: clear it.
    const body: CredentialPutModel =
      trimmed === (current?.label ?? '') ? { value } : { value, label: trimmed || null }
    onSave(body)
  }
  return (
    <Dialog
      open
      onClose={pending ? undefined : onCancel}
      className={className}
      aria-labelledby={titleId}
      fullWidth
      maxWidth="sm"
    >
      <form onSubmit={submit} noValidate>
        <DialogTitle id={titleId}>
          {current ? 'Replace' : 'Connect'} {ownerText} {provider.name} credential
        </DialogTitle>
        <DialogContent>
          <Stack gap={2}>
            <DialogContentText>
              {provider.description}. Sessions receive it as <code>{provider.env}</code>. The
              tracker stores it encrypted and never shows it again: only its last 4 characters.
            </DialogContentText>
            {error && (
              <Alert severity="error" role="alert">
                Could not save: {error}
              </Alert>
            )}
            <TextField
              label={`${provider.name} token`}
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoComplete="off"
              inputProps={{
                autoCorrect: 'off',
                autoCapitalize: 'off',
                spellCheck: false,
                'data-1p-ignore': true,
                'data-lpignore': 'true',
              }}
              disabled={pending}
              required
              autoFocus
              fullWidth
            />
            <TextField
              label="Label (optional)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              helperText="Names it for people, e.g. “work account”."
              inputProps={{ maxLength: 100 }}
              disabled={pending}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onCancel} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={pending || !value}>
            {pending ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
