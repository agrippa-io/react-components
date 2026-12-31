import React from 'react'
import {
  Stack,
  SvgIcon,
  Typography,
  type SvgIconProps,
  type SxProps,
  type Theme,
} from '@mui/material'

import { uiProps } from '../Ui'

const LockIcon = (p: SvgIconProps) => (
  <SvgIcon {...p}>
    <path d="M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zM9 6a3 3 0 0 1 6 0v2H9V6z" />
  </SvgIcon>
)

export interface DeniedNoteProps {
  /** The element id (`data-ui`), emitted only when set. */
  ui?: string
  /** Why the controls next to it are off. Nothing renders when empty. */
  reason: string | null | undefined
  sx?: SxProps<Theme>
  className?: string
}

/**
 * Why the controls next to it are off: the user lacks the capability, or it
 * is still being checked. Renders nothing when `reason` is empty.
 */
export function DeniedNote({ reason, ui, sx, className }: DeniedNoteProps) {
  if (!reason) return null
  return (
    <Stack
      direction="row"
      gap={0.75}
      alignItems="center"
      role="note"
      data-testid="denied-note"
      {...uiProps(ui)}
      sx={sx}
      className={className}
    >
      <LockIcon sx={{ fontSize: 14, color: 'text.secondary' }} aria-hidden />
      <Typography variant="caption" color="text.secondary">
        {reason}
      </Typography>
    </Stack>
  )
}
