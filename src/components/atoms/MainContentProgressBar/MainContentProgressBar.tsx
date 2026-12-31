import React from 'react'

import { Box, LinearProgress } from '@mui/material'

import { uiProps } from '../Ui'

export interface MainContentProgressBarProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** 0-100 when known, otherwise indeterminate. */
  value?: number
  /** Accessible name. */
  label?: string
}

/** A 2px progress bar pinned to the top of the main content slot, full width of its container. */
export const MainContentProgressBar = ({
  value,
  label = 'Loading page',
  ui,
}: MainContentProgressBarProps) => (
  <Box
    {...uiProps(ui ?? 'main-content-progress-bar')}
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
