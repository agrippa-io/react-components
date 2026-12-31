import React from 'react'
import { Box, Skeleton, Stack, Typography, type SxProps, type Theme } from '@mui/material'

import { Spinner } from '../../atoms/Spinner'
import { uiProps } from '../../atoms/Ui'

export interface LoadingStateProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** `spinner` (default) or `skeleton` rows. */
  variant?: 'spinner' | 'skeleton'
  /** Text under the spinner, and the accessible name. */
  label?: string
  /** Number of skeleton rows. */
  rows?: number
  dense?: boolean
  sx?: SxProps<Theme>
  className?: string
}

/** The loading placeholder of a panel or a page: a spinner or skeleton rows. */
export function LoadingState({
  variant = 'spinner',
  label = 'Loading',
  rows = 3,
  dense = false,
  ui,
  sx,
  className,
}: LoadingStateProps) {
  return (
    <Box
      {...uiProps(ui ?? 'loading-state')}
      role="status"
      aria-busy="true"
      aria-label={label}
      className={className}
      sx={[{ py: dense ? 2 : 4, px: 2 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {variant === 'skeleton' ? (
        <Stack gap={1} data-testid="loading-skeleton">
          {Array.from({ length: rows }, (_, i) => (
            <Skeleton key={i} variant="text" height={dense ? 18 : 24} />
          ))}
        </Stack>
      ) : (
        <Stack alignItems="center" gap={1}>
          <Spinner label={label} />
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
        </Stack>
      )}
    </Box>
  )
}
