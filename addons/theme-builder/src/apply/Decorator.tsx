import React from 'react'
import Box from '@mui/material/Box'
import { ThemeProvider } from '@mui/material/styles'
import { getDesignTheme, resolveThemeMode, systemPrefersDark } from '../../../../src/theme'
import type { ThemeMode } from '../../../../src/theme'
import type { Applier } from './apply'
import type { ThemeBuilderState } from '../channel'
import { COMPARE_GLOBAL, Compare, resolveCompare } from '../compare'

interface Context {
  globals?: { mode?: ThemeMode; [COMPARE_GLOBAL]?: string }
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
    // Not DesignThemeProvider: it memoises on the id, so a rebuilt draft would not reach the
    // story. Reading the registry on every render picks the new build up with no remount.
    const mode = resolveThemeMode(context.globals?.mode ?? 'light', systemPrefersDark())
    const compare = resolveCompare(context.globals?.[COMPARE_GLOBAL])
    const base = getState().draft?.base
    if (compare !== 'off' && base) {
      return (
        <Compare
          mode={compare}
          baseId={base}
          draftId={id}
          themeMode={context.globals?.mode ?? 'light'}
          Story={Story}
        />
      )
    }
    return (
      <ThemeProvider theme={getDesignTheme(id, mode)}>
        <Box sx={{ bgcolor: 'background.default', color: 'text.primary' }}>
          <Story />
        </Box>
      </ThemeProvider>
    )
  }
