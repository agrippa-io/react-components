import React from 'react'

import { Box, LinearProgress } from '@mui/material'

export interface MainContentProgressBarProps {
  /** 0-100 when known, otherwise indeterminate. */
  value?: number
  /** Accessible name. */
  label?: string
}

/** A 2px progress bar pinned to the top of the main content slot, full width of its container. */
export const MainContentProgressBar = ({
  value,
  label = 'Loading page',
}: MainContentProgressBarProps) => (
  <Box
    data-ui="main-content-progress-bar"
    sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2 }}
  >
    <LinearProgress
      variant={value === undefined ? 'indeterminate' : 'determinate'}
      value={value}
      aria-label={label}
      sx={{ height: 2 }}
    />
  </Box>
)
