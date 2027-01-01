import { addons } from 'storybook/manager-api'
import { getThemeDefinition, listThemes, registerTheme } from '../../src/theme/registry'
import { resolveDesignMode } from '../../src/theme/create'
import type { ThemeDefinition } from '../../src/theme/definition'
import { registerThemeBuilder } from './src/register'

registerThemeBuilder({
  register: (id, callback) => addons.register(id, callback),
  add: (id, addon) => addons.add(id, addon as never),
  // A getter: the manager sets its channel after the addon bundles load, so it is read when a callback runs.
  get channel() {
    return addons.getChannel()
  },
  // Storybook sets CONFIG_TYPE: 'DEVELOPMENT' for `storybook dev`, which has the server channel.
  serverPresent: (globalThis as { CONFIG_TYPE?: string }).CONFIG_TYPE === 'DEVELOPMENT',
  // The preview has loaded `src/themes/*.json` (the manager cannot); register what it sends.
  loadThemes: (themes) => themes.forEach((t) => registerTheme(t as ThemeDefinition)),
  bases: () => listThemes().map((t) => t.id),
  newTheme: () => ({
    existingIds: listThemes().map((t) => t.id),
    resolveMode: (base, mode) =>
      resolveDesignMode(getThemeDefinition(base)!, mode, { resolve: getThemeDefinition }),
  }),
})
