import '@fontsource/roboto/300.css'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import '@fontsource/material-icons'

import React from 'react'
import Box from '@mui/material/Box'
import { draftDecorator } from '../addons/theme-builder/preview'
import { DesignSystemProvider } from '../src/provider'
import { DesignThemeProvider } from '../src/theme'
import {
  loadGlobals,
  modeToolbarItems,
  resolveGlobals,
  saveGlobals,
  ALL_THEMES,
  gridCells,
  splitToolbarItems,
  themeToolbarItems,
} from '../src/storybook/themeToolbar'

// The clock stories and screenshots share (D10): a fixed instant from the provider.
export const STORY_NOW = new Date('2026-01-15T12:00:00.000Z')

// Wraps every story in the design system and the selected theme and mode (4.1).
// The registry is read at run time. The choice goes to local storage; the URL's
// `globals=theme:...;mode:...` is Storybook's own and wins over the stored value.
const withDesignSystem = (Story, context) => {
  const globals = resolveGlobals(context.globals)
  const { theme, mode } = globals
  saveGlobals(globals)
  const h = React.createElement
  if (theme === ALL_THEMES) {
    // Side by side (4.2): the story once per theme (and per mode with the grid toggle), labelled.
    const cells = gridCells(globals).map((cell) =>
      h(
        'section',
        { key: cell.label, 'data-testid': 'theme-cell', 'aria-label': cell.label },
        h(
          DesignThemeProvider,
          { theme: cell.theme, mode: cell.mode, baseline: false },
          h(
            Box,
            {
              sx: {
                p: 2,
                border: 1,
                borderColor: 'divider',
                bgcolor: 'background.default',
                color: 'text.primary',
              },
            },
            h(
              Box,
              {
                component: 'h3',
                sx: { m: 0, mb: 1, fontSize: 12, fontFamily: 'monospace', opacity: 0.7 },
              },
              cell.label,
            ),
            h(Story),
          ),
        ),
      ),
    )
    return h(
      DesignSystemProvider,
      { now: () => STORY_NOW },
      h(
        Box,
        {
          sx: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 2,
            p: 2,
          },
        },
        ...cells,
      ),
    )
  }
  return h(
    DesignSystemProvider,
    { now: () => STORY_NOW },
    h(
      DesignThemeProvider,
      { theme, mode },
      h(Box, { sx: { p: 2, bgcolor: 'background.default', color: 'text.primary' } }, h(Story)),
    ),
  )
}

/** @type {import('@storybook/react-vite').Preview} */
const preview = {
  parameters: {
    // Note: SB 7's `actions: { argTypesRegex: '^on[A-Z].*' }` was removed —
    // it auto-spied on every `on*` prop. SB 8/9 require explicit per-arg
    // wiring with `fn()` from '@storybook/test' on each meta that wants to
    // observe handler calls. Add per-story when needed.
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },

  // The first decorator is the innermost: the draft's theme must sit inside the selector's, so it wins.
  decorators: [draftDecorator, withDesignSystem],

  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: themeToolbarItems(),
        dynamicTitle: true,
      },
    },
    mode: {
      description: 'Colour mode',
      toolbar: {
        title: 'Mode',
        icon: 'circlehollow',
        items: modeToolbarItems(),
        dynamicTitle: true,
      },
    },
    split: {
      description: 'All themes grid: also split by light and dark',
      toolbar: { title: 'Grid', icon: 'grid', items: splitToolbarItems(), dynamicTitle: true },
    },
  },
  initialGlobals: loadGlobals(),

  // Global tags — `autodocs` here generates docs for every story, preserving
  // the original `docs.autodocs: true` behavior (deprecated in SB 8, removed
  // in SB 9). Per-story opt-out via `tags: ['!autodocs']` on a meta.
  // `visual` puts every story in the screenshots (yarn test:visual). One that
  // cannot be made stable (a map, a live chart) opts out with tags: ['!visual'] and
  // a comment saying why.
  tags: ['autodocs', 'visual'],
}

export default preview
