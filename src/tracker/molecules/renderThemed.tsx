import React, { type ReactElement } from 'react'
import { render, type RenderResult } from '@testing-library/react'
import { ThemeProvider } from '@mui/material/styles'

import { createDesignTheme } from '../../theme/create'
import { epicTracker } from '../../theme/epic-tracker'

/** Renders in the epic-tracker theme (tests only). */
export const renderThemed = (ui: ReactElement): RenderResult =>
  render(<ThemeProvider theme={createDesignTheme(epicTracker, 'light')}>{ui}</ThemeProvider>)
