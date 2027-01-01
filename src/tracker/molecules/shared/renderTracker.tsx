import React, { type ReactElement, type ReactNode } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import { render, type RenderResult } from '@testing-library/react'

import { getDesignTheme } from '../../../theme/registry'

/** Render inside the epic-tracker theme (test helper; `rerender` keeps the theme). */
export const renderTracker = (ui: ReactElement, mode: 'light' | 'dark' = 'light'): RenderResult =>
  render(ui, {
    wrapper: ({ children }: { children?: ReactNode }) => (
      <ThemeProvider theme={getDesignTheme('epic-tracker', mode)}>{children}</ThemeProvider>
    ),
  })
