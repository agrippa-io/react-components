import { addons } from 'storybook/manager-api'
import { getThemeDefinition, listThemes } from '../../src/theme/registry'
import { resolveDesignMode } from '../../src/theme/create'
import { registerThemeBuilder } from './src/register'

registerThemeBuilder({
  register: (id, callback) => addons.register(id, callback),
  add: (id, addon) => addons.add(id, addon as never),
  channel: addons.getChannel(),
  // Storybook sets CONFIG_TYPE: 'DEVELOPMENT' for `storybook dev`, which has the server channel.
  serverPresent: (globalThis as { CONFIG_TYPE?: string }).CONFIG_TYPE === 'DEVELOPMENT',
  bases: () => listThemes().map((t) => t.id),
  newTheme: () => ({
    existingIds: listThemes().map((t) => t.id),
    resolveMode: (base, mode) =>
      resolveDesignMode(getThemeDefinition(base)!, mode, { resolve: getThemeDefinition }),
  }),
})
