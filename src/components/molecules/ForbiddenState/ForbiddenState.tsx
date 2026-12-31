import React from 'react'
import { Alert, AlertTitle, Box, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface ForbiddenStateProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  title?: string
  /** Who may see this, in words (for example "a platform admin"). */
  requirement?: string
  dense?: boolean
  sx?: SxProps<Theme>
  className?: string
}

/** The caller is signed in but their role does not allow this screen (a route gate or a 403). */
export function ForbiddenState({
  title = 'You don’t have access to this page',
  requirement,
  dense = false,
  ui,
  sx,
  className,
}: ForbiddenStateProps) {
  return (
    <Box
      {...uiProps(ui ?? 'forbidden-state')}
      className={className}
      sx={[
        { py: dense ? 2 : 4, px: dense ? 1 : 2, display: 'flex', justifyContent: 'center' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Alert severity="warning" sx={{ maxWidth: 560, width: '100%', textAlign: 'left' }}>
        <AlertTitle>{title}</AlertTitle>
        {requirement
          ? `Only ${requirement} can open it. Ask an owner of your organization if you need access.`
          : 'Your role doesn’t allow this. Ask an owner of your organization if you need access.'}
      </Alert>
    </Box>
  )
}
