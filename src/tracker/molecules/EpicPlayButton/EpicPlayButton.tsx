import React from 'react'
import {
  Button,
  CircularProgress,
  Stack,
  SvgIcon,
  Tooltip,
  Typography,
  type SvgIconProps,
} from '@mui/material'

import type { EpicPlayAction, EpicPlayButtonProps } from '../../types/groupA'

export type { EpicPlayButtonProps }

const PlayIcon = (p: SvgIconProps) => (
  <SvgIcon {...p}>
    <path d="M8 5v14l11-7z" />
  </SvgIcon>
)
const StopIcon = (p: SvgIconProps) => (
  <SvgIcon {...p}>
    <path d="M6 6h12v12H6z" />
  </SvgIcon>
)

const COPY: Record<EpicPlayAction, { label: string; hint: string }> = {
  stop: { label: 'Stop', hint: 'Pause every live session of this epic. Play resumes them.' },
  resume: { label: 'Play', hint: "Resume the epic's paused sessions." },
  start: {
    label: 'Play',
    hint: 'Start the epic on autopilot: a new run, its epic session queued for a runner.',
  },
  waiting: { label: 'Play', hint: 'Queued: waiting for a runner to pick the epic up.' },
}

/**
 * The epic header's play / stop: runs or pauses the epic as a whole. `action`
 * says what a click does; `error` is the last click's failure. `deniedReason`:
 * the user may not operate the epic, so the button is off and its hover text says why.
 */
export function EpicPlayButton({
  action,
  pending = false,
  error,
  onClick,
  deniedReason = null,
  className,
}: EpicPlayButtonProps) {
  const copy = action ? COPY[action] : { label: 'Play', hint: "Loading the epic's sessions…" }
  const stopping = action === 'stop'
  return (
    <Stack direction="row" alignItems="center" gap={1} className={className}>
      {error && (
        <Typography
          variant="caption"
          role="alert"
          color="error"
          sx={{ maxWidth: 260 }}
          noWrap
          title={error}
        >
          {error}
        </Typography>
      )}
      <Tooltip title={deniedReason ?? copy.hint} enterDelay={deniedReason ? 0 : 300}>
        <span>
          <Button
            size="small"
            variant="contained"
            color={stopping ? 'error' : 'success'}
            disabled={!!deniedReason || !action || action === 'waiting' || pending}
            onClick={onClick}
            startIcon={
              pending ? (
                <CircularProgress size={14} color="inherit" />
              ) : stopping ? (
                <StopIcon fontSize="small" />
              ) : (
                <PlayIcon fontSize="small" />
              )
            }
            aria-label={`${copy.label} the epic`}
          >
            {copy.label}
          </Button>
        </span>
      </Tooltip>
    </Stack>
  )
}
