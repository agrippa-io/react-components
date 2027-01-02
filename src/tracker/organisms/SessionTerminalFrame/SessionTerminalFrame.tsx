import React from 'react'
import { Alert, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'

import { StepUpDialog } from '../../molecules/StepUpDialog'
import type { SessionTerminalProps, TerminalModeKey, TerminalRoleModel } from '../../types/groupC'

export type { SessionTerminalProps }

const MODE_LABEL: Record<TerminalModeKey, string> = { claude: 'Claude Code', shell: 'Shell' }
const MODE_HINT: Record<TerminalModeKey, string> = {
  claude:
    'The interactive Claude Code TUI on this session (claude --resume). The headless driver pauses while a terminal is attached and picks up again, with a note, when the last one detaches.',
  shell: "A login shell in the session's working directory.",
}

/** Who holds the keyboard, as a line under the controls. */
export function roleText(role: TerminalRoleModel): string {
  const others = role.viewers - 1
  const watching = others > 0 ? ` · ${others} other ${others === 1 ? 'viewer' : 'viewers'}` : ''
  if (role.role === 'writer') return `You have control${watching}`
  return `Watching read-only: ${role.writerActor ?? 'nobody'} has control${watching}`
}

/**
 * The frame of a session's web terminal (design-system-tracker-1 D6): mode tabs, the toolbar
 * (open, detach, take control), its status and the surface. The app mounts xterm and the relay
 * into `surface` and owns the step-up sign-in; the library has no xterm dependency.
 */
export function SessionTerminalFrame({
  mode,
  onModeChange,
  status,
  role,
  unavailableReason,
  notice,
  onDismissNotice,
  onOpen,
  onDetach,
  onTakeControl,
  stepUp,
  onStepUpSignIn,
  onStepUpCancel,
  surface,
  className,
}: SessionTerminalProps) {
  const attached = status === 'connecting' || status === 'open'
  return (
    <Stack gap={1.5} className={className}>
      <Stack direction="row" gap={2} alignItems="center" flexWrap="wrap">
        <ToggleButtonGroup
          size="small"
          exclusive
          value={mode}
          disabled={attached}
          aria-label="Terminal mode"
          onChange={(_e, m: TerminalModeKey | null) => m && onModeChange(m)}
        >
          <ToggleButton value="claude">{MODE_LABEL.claude}</ToggleButton>
          <ToggleButton value="shell">{MODE_LABEL.shell}</ToggleButton>
        </ToggleButtonGroup>
        {attached ? (
          <Button variant="outlined" size="small" onClick={onDetach}>
            Detach
          </Button>
        ) : (
          <Button
            variant="contained"
            size="small"
            disabled={unavailableReason !== null}
            onClick={onOpen}
          >
            {status === 'idle' ? 'Open terminal' : 'Reconnect'}
          </Button>
        )}
        {role?.role === 'reader' && (
          <Button size="small" onClick={onTakeControl}>
            Take control
          </Button>
        )}
        {status === 'connecting' && (
          <Typography variant="body2" color="text.secondary">
            Connecting…
          </Typography>
        )}
        {role && (
          <Typography variant="body2" color="text.secondary" role="status">
            {roleText(role)}
          </Typography>
        )}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {unavailableReason ?? MODE_HINT[mode]}
      </Typography>
      {notice && (
        <Alert severity={notice.severity} onClose={onDismissNotice}>
          {notice.text}
        </Alert>
      )}
      <StepUpDialog
        open={stepUp !== null}
        terminal={MODE_LABEL[mode]}
        again={stepUp?.again}
        onSignIn={onStepUpSignIn}
        onCancel={onStepUpCancel}
      />
      {surface}
    </Stack>
  )
}
