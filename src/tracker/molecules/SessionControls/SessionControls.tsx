import React, { useState, type MouseEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  Snackbar,
  SvgIcon,
  Switch,
  Tooltip,
} from '@mui/material'

import type { LiveSessionCountsModel, SessionControlsProps } from '../../types/groupC'

export type { SessionControlsProps }

/** "2 running · 1 waiting on input · 1 idle", or "No live sessions". */
export function liveSessionsText(c: LiveSessionCountsModel): string {
  const parts = (
    [
      [c.running, 'running'],
      [c.waitingInput, 'waiting on input'],
      [c.idle, 'idle'],
      [c.queued, 'queued'],
      [c.paused, 'paused'],
    ] as const
  )
    .filter(([n]) => n)
    .map(([n, what]) => `${n} ${what}`)
  return parts.length ? parts.join(' · ') : 'No live sessions'
}

const ArrowIcon = () => (
  <SvgIcon aria-hidden sx={{ fontSize: 18, mr: -0.5 }}>
    <path d="M7 10l5 5 5-5z" />
  </SvgIcon>
)

/**
 * The header's session controls: how many sessions are running across epics (a click opens the
 * runs menu, which the host draws through `renderMenu`), and the pause-all switch. Pausing
 * everything asks first, since it interrupts every running turn; resuming does not. Without the
 * access the switch is off, the reason on hover.
 */
export function SessionControls({
  counts,
  capped = false,
  paused,
  pending = false,
  error = null,
  onDismissError,
  onPausedChange,
  renderMenu,
  onMenuClose,
  pauseDeniedReason = null,
  className,
}: SessionControlsProps) {
  const [confirming, setConfirming] = useState(false)
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const running = counts ? `${counts.running}${capped ? '+' : ''} running` : '… running'
  const breakdown = counts
    ? `${liveSessionsText(counts)}${capped ? ' (first 200 listed)' : ''}`
    : 'Loading sessions'
  const toggle = (next: boolean) => (next ? setConfirming(true) : onPausedChange(false))
  return (
    <Box className={className} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Tooltip title={breakdown}>
        <Chip
          size="small"
          data-testid="running-sessions"
          aria-label={`Sessions: ${breakdown}`}
          label={
            renderMenu ? (
              <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center' }}>
                {running}
                <ArrowIcon />
              </Box>
            ) : (
              running
            )
          }
          color={counts?.running ? 'warning' : 'default'}
          variant={counts?.running ? 'filled' : 'outlined'}
          {...(renderMenu
            ? {
                onClick: (e: MouseEvent<HTMLDivElement>) => setMenuAnchor(e.currentTarget),
                'aria-haspopup': 'dialog' as const,
                'aria-expanded': Boolean(menuAnchor),
              }
            : {})}
        />
      </Tooltip>
      {renderMenu?.({
        anchorEl: menuAnchor,
        onClose: () => {
          setMenuAnchor(null)
          onMenuClose?.()
        },
      })}
      <Tooltip title={pauseDeniedReason ?? ''} describeChild>
        <FormControlLabel
          sx={{ mr: 0 }}
          label="Pause all"
          control={
            <Switch
              size="small"
              color="warning"
              checked={paused === true}
              disabled={!!pauseDeniedReason || paused === undefined || pending}
              onChange={(e) => toggle(e.target.checked)}
              inputProps={{ 'aria-describedby': 'pause-all-state' }}
            />
          }
        />
      </Tooltip>
      <Box component="span" id="pause-all-state" sx={{ display: 'none' }}>
        {paused ? 'Every live session is paused and nothing new starts' : 'Sessions run'}
      </Box>
      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        aria-labelledby="pause-all-title"
      >
        <DialogTitle id="pause-all-title">Pause every session?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Every live session pauses, interrupting a running turn, and no new session starts until
            you turn this off.
            {counts ? ` ${liveSessionsText(counts)}.` : ''}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)}>Cancel</Button>
          <Button
            color="warning"
            variant="contained"
            onClick={() => {
              setConfirming(false)
              onPausedChange(true)
            }}
          >
            Pause all
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={Boolean(error)}
        onClose={onDismissError}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="error"
          onClose={onDismissError}
        >{`Pause-all was not changed: ${error ?? ''}`}</Alert>
      </Snackbar>
    </Box>
  )
}
