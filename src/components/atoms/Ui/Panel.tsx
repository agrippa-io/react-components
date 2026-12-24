import React from 'react'

import { Box, BoxProps } from '@mui/material'

import { UI_PANEL_ATTR } from './uiProps'

export interface IPanelProps extends Omit<BoxProps, 'ui'> {
  /** The panel key, `<area>.<name>` (e.g. `payments.paymentDetails`). */
  ui: string
}

/** Marks a screen region as a panel: every `ui` id inside is unique within it. */
export const Panel = ({ ui, children, ...boxProps }: IPanelProps) => (
  <Box {...boxProps} {...{ [UI_PANEL_ATTR]: ui }}>
    {children}
  </Box>
)
