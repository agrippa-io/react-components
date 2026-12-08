import React, { useState } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  SvgIcon,
  TextField,
  Typography,
} from '@mui/material'

import type { MessageActionSet } from './messageActions.utils'
import { REPORT_REASON_MAX } from './messageActions.utils'

const MoreIcon = () => (
  <SvgIcon fontSize="small">
    <path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
  </SvgIcon>
)

export type MessageActionKind = keyof MessageActionSet

export interface MessageActionsMenuProps {
  actions: MessageActionSet
  /** Names the message for screen readers, e.g. `Grace Hopper at 9:02 AM`. */
  label: string
  onSelect: (kind: MessageActionKind) => void
}

/** The `⋯` button on a message and its menu: Edit, Delete, Report. */
export const MessageActionsMenu = ({ actions, label, onSelect }: MessageActionsMenuProps) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const choose = (kind: MessageActionKind) => {
    setAnchor(null)
    onSelect(kind)
  }
  return (
    <>
      <IconButton
        size="small"
        className="chat-message-actions"
        aria-label={`Actions for the message from ${label}`}
        aria-haspopup="menu"
        aria-expanded={anchor ? true : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ alignSelf: 'flex-start', opacity: anchor ? 1 : undefined }}
      >
        <MoreIcon />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {actions.edit && <MenuItem onClick={() => choose('edit')}>Edit</MenuItem>}
        {actions.delete && (
          <MenuItem onClick={() => choose('delete')} sx={{ color: 'error.main' }}>
            Delete
          </MenuItem>
        )}
        {actions.report && <MenuItem onClick={() => choose('report')}>Report</MenuItem>}
      </Menu>
    </>
  )
}

export interface MessageEditorProps {
  value: string
  onChange: (value: string) => void
  onSave: () => void
  onCancel: () => void
  saving?: boolean
  error?: string
  maxLength: number
}

/** Edits a message in place: Enter saves, Shift+Enter adds a line, Escape cancels. */
export const MessageEditor = ({
  value,
  onChange,
  onSave,
  onCancel,
  saving = false,
  error,
  maxLength,
}: MessageEditorProps) => (
  <Box sx={{ my: 0.5 }}>
    <TextField
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onCancel()
        } else if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
          event.preventDefault()
          onSave()
        }
      }}
      inputProps={{ 'aria-label': 'Edit message' }}
      autoFocus
      multiline
      fullWidth
      size="small"
      disabled={saving}
      error={Boolean(error) || value.length > maxLength}
      helperText={
        error ??
        (value.length > maxLength * 0.9
          ? `${value.length} / ${maxLength}`
          : 'Enter to save, Escape to cancel')
      }
    />
    <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
      <Button size="small" variant="contained" onClick={onSave} disabled={saving}>
        Save
      </Button>
      <Button size="small" color="inherit" onClick={onCancel} disabled={saving}>
        Cancel
      </Button>
    </Box>
  </Box>
)

export interface DeleteMessageDialogProps {
  open: boolean
  busy?: boolean
  error?: string
  /** The viewer is deleting someone else's message as a conversation admin. */
  asModerator?: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Confirms a delete: the body and mentions are cleared for everyone. */
export const DeleteMessageDialog = ({
  open,
  busy = false,
  error,
  asModerator = false,
  onConfirm,
  onClose,
}: DeleteMessageDialogProps) => (
  <Dialog open={open} onClose={busy ? undefined : onClose} aria-labelledby="chat-delete-title">
    <DialogTitle id="chat-delete-title">Delete this message?</DialogTitle>
    <DialogContent>
      <DialogContentText>
        {asModerator
          ? 'You are deleting another member’s message as a conversation admin. Everyone will see that it was deleted.'
          : 'Everyone in the conversation will see that it was deleted. This cannot be undone.'}
      </DialogContentText>
      {error && (
        <Typography role="alert" color="error" variant="body2" sx={{ mt: 1 }}>
          {error}
        </Typography>
      )}
    </DialogContent>
    <DialogActions>
      <Button color="inherit" onClick={onClose} disabled={busy}>
        Cancel
      </Button>
      <Button color="error" variant="contained" onClick={onConfirm} disabled={busy}>
        Delete
      </Button>
    </DialogActions>
  </Dialog>
)

export interface ReportMessageDialogProps {
  open: boolean
  reason: string
  onReasonChange: (reason: string) => void
  busy?: boolean
  error?: string
  maxLength?: number
  onConfirm: () => void
  onClose: () => void
}

/** Asks why a message is being reported; the organization's admins review reports. */
export const ReportMessageDialog = ({
  open,
  reason,
  onReasonChange,
  busy = false,
  error,
  maxLength = REPORT_REASON_MAX,
  onConfirm,
  onClose,
}: ReportMessageDialogProps) => (
  <Dialog
    open={open}
    onClose={busy ? undefined : onClose}
    aria-labelledby="chat-report-title"
    fullWidth
    maxWidth="xs"
  >
    <DialogTitle id="chat-report-title">Report this message</DialogTitle>
    <DialogContent>
      <DialogContentText sx={{ mb: 2 }}>
        Your organization’s admins will see the message and your reason. The author is not told who
        reported it.
      </DialogContentText>
      <TextField
        label="Reason"
        value={reason}
        onChange={(event) => onReasonChange(event.target.value)}
        autoFocus
        multiline
        minRows={2}
        fullWidth
        disabled={busy}
        error={Boolean(error)}
        helperText={error ?? `${reason.trim().length} / ${maxLength}`}
      />
    </DialogContent>
    <DialogActions>
      <Button color="inherit" onClick={onClose} disabled={busy}>
        Cancel
      </Button>
      <Button variant="contained" onClick={onConfirm} disabled={busy}>
        Report
      </Button>
    </DialogActions>
  </Dialog>
)
