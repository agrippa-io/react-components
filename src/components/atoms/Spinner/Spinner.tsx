import React from 'react'

import { CircularProgress, type CircularProgressProps } from '@mui/material'

export interface SpinnerProps {
  /** Diameter in px. */
  size?: number
  /** Accessible name. */
  label?: string
  color?: CircularProgressProps['color']
  sx?: CircularProgressProps['sx']
  className?: string
}

/** A circular indeterminate spinner. */
export const Spinner = ({ size = 24, label = 'Loading', color, sx, className }: SpinnerProps) => (
  <CircularProgress
    data-ui="spinner"
    className={className}
    size={size}
    color={color}
    aria-label={label}
    sx={sx}
  />
)
