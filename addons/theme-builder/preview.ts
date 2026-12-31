// The preview entry (theme-builder-1 1.5): mirrors the manager's draft over the channel, builds
// and registers it, and wraps stories in it when it is selected. Logic lives in src/apply.
import { addons } from 'storybook/preview-api'
import { FORCE_RE_RENDER } from 'storybook/internal/core-events'
import { createApplier, createDraftDecorator } from './src/apply'
import { connectFollower } from './src/channel'

const channel = addons.getChannel()
const applier = createApplier(channel, () => channel.emit(FORCE_RE_RENDER))
const follower = connectFollower(channel, (state) => {
  applier.apply(state)
  // A selection change with no rebuild still has to redraw.
  channel.emit(FORCE_RE_RENDER)
})

export const decorators = [createDraftDecorator(applier, follower.get)]
