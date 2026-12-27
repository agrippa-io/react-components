import React, { createContext, useContext } from 'react'

import { Box, BoxProps } from '@mui/material'

import { UI_PANEL_ATTR } from './uiProps'

/** The key of the enclosing `Panel`, or undefined outside one. */
const PanelContext = createContext<string | undefined>(undefined)
export const usePanel = () => useContext(PanelContext)

export interface IPanelProps extends Omit<BoxProps, 'ui'> {
  /** The panel key, `<area>.<name>` (e.g. `payments.paymentDetails`). */
  ui: string
}

/** Marks a screen region as a panel: every `ui` id inside is unique within it. */
export const Panel = ({ ui, children, ...boxProps }: IPanelProps) => (
  <PanelContext.Provider value={ui}>
    <Box {...boxProps} {...{ [UI_PANEL_ATTR]: ui }}>
      {children}
    </Box>
  </PanelContext.Provider>
)
