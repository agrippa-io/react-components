import React from 'react'
import { Alert, AlertTitle, Box, Button, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface ErrorStateProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  title?: string
  message?: string
  /** Shows a Retry button when set. */
  onRetry?: () => void
  /** Compact variant for a table body or a panel. */
  dense?: boolean
  sx?: SxProps<Theme>
  className?: string
}

/** A failed-to-load surface with an optional retry, for errors that are not fatal to the page. */
export function ErrorState({
  title = 'Couldn’t load this',
  message = 'Something went wrong while loading. Please try again.',
  onRetry,
  dense = false,
  ui,
  sx,
  className,
}: ErrorStateProps) {
  return (
    <Box
      {...uiProps(ui ?? 'error-state')}
      className={className}
      sx={[
        { py: dense ? 2 : 4, px: dense ? 1 : 2, display: 'flex', justifyContent: 'center' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Alert
        severity="error"
        sx={{ maxWidth: 560, width: '100%', textAlign: 'left' }}
        action={
          onRetry && (
            <Button color="inherit" size="small" onClick={onRetry}>
              Retry
            </Button>
          )
        }
      >
        <AlertTitle>{title}</AlertTitle>
        {message}
      </Alert>
    </Box>
  )
}
