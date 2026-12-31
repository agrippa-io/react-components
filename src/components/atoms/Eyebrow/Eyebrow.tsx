import React, { type ReactNode } from 'react'
import { Typography } from '@mui/material'

export interface EyebrowProps {
  children: ReactNode
}

/** Small uppercase label above a heading ("Epic report · …"). */
export const Eyebrow = ({ children }: EyebrowProps) => (
  <Typography variant="overline" component="div" color="text.secondary">
    {children}
  </Typography>
)
