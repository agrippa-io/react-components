import React from 'react'
import Box from '@mui/material/Box'
import { DesignThemeProvider } from '../../../../src/theme'
import type { ThemeMode } from '../../../../src/theme'
import type { Applier } from './apply'
import type { ThemeBuilderState } from '../channel'

interface Context {
  globals?: { mode?: ThemeMode }
}

/**
 * A story decorator that sits inside the selector's: with no selected draft it returns the story
 * untouched; with one it nests the draft's theme (last good build) over it.
 */
export const createDraftDecorator =
  (applier: Applier, getState: () => ThemeBuilderState) =>
  (Story: React.ComponentType, context: Context) => {
    const id = applier.activeId(getState())
    if (!id) return <Story />
    return (
      <DesignThemeProvider theme={id} mode={context.globals?.mode ?? 'light'} baseline={false}>
        <Box sx={{ bgcolor: 'background.default', color: 'text.primary' }}>
          <Story />
        </Box>
      </DesignThemeProvider>
    )
  }
