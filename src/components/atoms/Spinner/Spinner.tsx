import React from 'react'

import { CircularProgress, type CircularProgressProps } from '@mui/material'

import { uiProps } from '../Ui'

export interface SpinnerProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** Diameter in px. */
  size?: number
  /** Accessible name. */
  label?: string
  color?: CircularProgressProps['color']
  sx?: CircularProgressProps['sx']
  className?: string
}

/** A circular indeterminate spinner. */
export const Spinner = ({
  size = 24,
  label = 'Loading',
  color,
  ui,
  sx,
  className,
}: SpinnerProps) => (
  <CircularProgress
    {...uiProps(ui ?? 'spinner')}
    className={className}
    size={size}
    color={color}
    aria-label={label}
    sx={sx}
  />
)
