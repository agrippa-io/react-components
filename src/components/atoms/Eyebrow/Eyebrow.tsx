import React, { type ReactNode } from 'react'
import { Typography } from '@mui/material'

import { uiProps } from '../Ui'

export interface EyebrowProps {
  children: ReactNode
  /** The element id (`data-ui`), emitted only when set. */
  ui?: string
}

/** Small uppercase label above a heading ("Epic report · …"). */
export const Eyebrow = ({ children, ui }: EyebrowProps) => (
  <Typography variant="overline" component="div" color="text.secondary" {...uiProps(ui)}>
    {children}
  </Typography>
)
