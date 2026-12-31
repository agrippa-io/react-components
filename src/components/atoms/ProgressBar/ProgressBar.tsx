import React from 'react'

import { LinearProgress, type LinearProgressProps } from '@mui/material'

import { uiProps } from '../Ui'

export interface ProgressBarProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  /** 0-100 when known; leave out for an indeterminate bar. */
  value?: number
  /** Accessible name of the bar. */
  label?: string
  /** Text read out with the value, e.g. "40%, 2 of 5 steps". */
  valueText?: string
  /** Bar height in px. */
  height?: number
  color?: LinearProgressProps['color']
  sx?: LinearProgressProps['sx']
  className?: string
}

/** A linear progress bar: determinate with a value, indeterminate without. */
export const ProgressBar = ({
  value,
  label,
  valueText,
  height,
  color,
  ui,
  sx,
  className,
}: ProgressBarProps) => (
  <LinearProgress
    {...uiProps(ui ?? 'progress-bar')}
    className={className}
    variant={value === undefined ? 'indeterminate' : 'determinate'}
    value={value}
    color={color}
    aria-label={label}
    aria-valuetext={valueText}
    sx={[
      height === undefined ? {} : { height, borderRadius: height / 2 },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  />
)
