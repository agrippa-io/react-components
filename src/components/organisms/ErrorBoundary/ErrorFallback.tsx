import React, { type ReactNode } from 'react'
import { Box, type SxProps, type Theme } from '@mui/material'

import { uiProps } from '../../atoms/Ui'
import { ErrorState } from '../../molecules/ErrorState'

export interface ErrorFallbackProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  error?: Error
  title?: string
  /** Text shown instead of the error's message. */
  message?: string
  /** Shows a Try again button when set. */
  onReset?: () => void
  /** Shows the error message and its stack. Off in production by default. */
  showDetails?: boolean
  actions?: ReactNode
  dense?: boolean
  sx?: SxProps<Theme>
  className?: string
}

/** The surface shown in place of a part of the page that crashed. */
export function ErrorFallback({
  error,
  title = 'Something went wrong',
  message,
  onReset,
  showDetails = false,
  actions,
  dense,
  ui,
  sx,
  className,
}: ErrorFallbackProps) {
  return (
    <Box {...uiProps(ui ?? 'error-fallback')} role="alert" className={className} sx={sx}>
      <ErrorState
        title={title}
        message={message ?? 'This part of the page failed to display. Please try again.'}
        onRetry={onReset}
        dense={dense}
      />
      {(showDetails && error) || actions ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          {showDetails && error && (
            <Box
              component="pre"
              data-testid="error-fallback-details"
              sx={{ m: 0, maxWidth: 560, overflow: 'auto', fontSize: 12 }}
            >
              {error.message}
              {error.stack ? `\n${error.stack}` : ''}
            </Box>
          )}
          {actions}
        </Box>
      ) : null}
    </Box>
  )
}
