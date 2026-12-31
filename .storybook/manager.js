import { addons } from 'storybook/manager-api'
import { themes } from 'storybook/theming'
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import { loadGlobals } from '../src/storybook/themeToolbar'
import { managerScheme, systemPrefersDark } from '../src/storybook/managerTheme'

// The Storybook UI itself goes light or dark with the mode toolbar choice (design-system-1 4.4).
const apply = (mode) => {
  const scheme = managerScheme(mode, systemPrefersDark())
  addons.setConfig({ theme: themes[scheme] })
}

apply(loadGlobals().mode)

addons.register('agrippa/manager-mode', () => {
  const channel = addons.getChannel()
  let current = loadGlobals().mode
  const onGlobals = (payload) => {
    current = payload?.globals?.mode
    apply(current)
  }
  channel.on(SET_GLOBALS, onGlobals)
  channel.on(GLOBALS_UPDATED, onGlobals)
  // `system` tracks the OS while it is selected.
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (current === 'system') apply(current)
  })
})
