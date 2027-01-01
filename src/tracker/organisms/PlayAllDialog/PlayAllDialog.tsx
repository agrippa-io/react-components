import React from 'react'
import {
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  Stack,
  Switch,
  SvgIcon,
  Tooltip,
  Typography,
} from '@mui/material'

import type { PlayAllButtonProps, PlayAllDialogProps } from '../../types'

const playIcon = (
  <SvgIcon fontSize="small">
    <path d="M8 5v14l11-7z" />
  </SvgIcon>
)

/**
 * The dashboard's play button: `count` is how many epics can start now (`checking` while their
 * sessions load), `total` how many open epics the dialog lists. It is open whenever there is one,
 * so the dialog can say why an epic cannot start.
 */
export function PlayAllButton({ count, total, checking, onClick, className }: PlayAllButtonProps) {
  const title = !total
    ? 'No open epic has anything to run.'
    : checking
      ? 'Checking which epics can start…'
      : 'Choose which epics autopilot picks up, now or once unblocked.'
  return (
    <Tooltip title={title} enterDelay={300}>
      <span className={className}>
        <Button
          size="small"
          variant="contained"
          color="success"
          disabled={!total}
          onClick={onClick}
          startIcon={playIcon}
        >
          Play epics ({checking ? '…' : count})
        </Button>
      </span>
    </Tooltip>
  )
}

/** Ticks the epics autopilot may pick up; nothing starts or is saved until confirmed. */
export function PlayAllDialog({
  open,
  rows,
  confirmLabel,
  confirmDisabled,
  pending,
  recommended,
  onRecommendedChange,
  onToggle,
  onConfirm,
  onClose,
  className,
}: PlayAllDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={pending ? undefined : onClose}
      aria-labelledby="play-all-title"
      aria-describedby="play-all-text"
      fullWidth
      maxWidth="sm"
      className={className}
    >
      <DialogTitle id="play-all-title">Play epics</DialogTitle>
      <DialogContent>
        <DialogContentText id="play-all-text" sx={{ mb: 1 }}>
          Autopilot picks up the ticked epics: unblocked ones start now, blocked ones once they are
          unblocked. Unticked epics are ignored. Its agents change code, and merge it where the
          epic&apos;s settings allow.
        </DialogContentText>
        <Stack gap={1}>
          {rows.map((r) => (
            <Stack key={r.key}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={r.checked}
                    disabled={r.disabled || pending}
                    onChange={(_e, checked) => onToggle(r.key, checked)}
                  />
                }
                label={
                  <Stack>
                    <Typography variant="body2">{r.title}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {r.key} · {r.note}
                    </Typography>
                  </Stack>
                }
              />
              {r.error && (
                <Typography variant="caption" role="alert" color="error" sx={{ pl: 4 }}>
                  {r.error}
                </Typography>
              )}
            </Stack>
          ))}
        </Stack>
        <FormControlLabel
          sx={{ mt: 2, alignItems: 'flex-start' }}
          control={
            <Switch
              checked={recommended}
              disabled={pending}
              onChange={(_e, on) => onRecommendedChange(on)}
              inputProps={{ 'aria-label': 'Take recommended answers' }}
            />
          }
          label={
            <Stack>
              <Typography variant="body2">Take recommended answers</Typography>
              <Typography variant="caption" color="text.secondary">
                {recommended
                  ? 'A question a person need not settle takes its recommended answer at once and is recorded. Credentials, spending, production and human gates still wait for a person.'
                  : 'Every question waits for a person to answer it.'}
              </Typography>
            </Stack>
          }
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="success"
          onClick={onConfirm}
          disabled={confirmDisabled || pending}
          startIcon={pending ? <CircularProgress size={14} color="inherit" /> : playIcon}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
