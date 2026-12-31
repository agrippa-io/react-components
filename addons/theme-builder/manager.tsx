import { addons } from 'storybook/manager-api'
import { registerThemeBuilder } from './src/register'

registerThemeBuilder({
  register: (id, callback) => addons.register(id, callback),
  add: (id, addon) => addons.add(id, addon as never),
})
