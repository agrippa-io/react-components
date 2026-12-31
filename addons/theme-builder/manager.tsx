import { addons } from 'storybook/manager-api'
import { listThemes } from '../../src/theme/registry'
import { registerThemeBuilder } from './src/register'

registerThemeBuilder({
  register: (id, callback) => addons.register(id, callback),
  add: (id, addon) => addons.add(id, addon as never),
  channel: addons.getChannel(),
  bases: () => listThemes().map((t) => t.id),
})
