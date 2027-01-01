// The preview entry (theme-builder-1 1.5): mirrors the manager's draft over the channel, builds
// and registers it, and wraps stories in it when it is selected. Logic lives in src/apply.
import { addons } from 'storybook/preview-api'
import { FORCE_RE_RENDER } from 'storybook/internal/core-events'
import { createApplier, createBatcher, createDraftDecorator } from './src/apply'
import { COMPARE_GLOBAL, compareToolbarItems } from './src/compare'
import { connectFollower } from './src/channel'

const channel = addons.getChannel()
const applier = createApplier(channel)
// Changes are batched per animation frame: one theme build and one redraw per batch. The redraw
// re-renders the story in place (no remount), so its state and scroll position survive an edit.
const batcher = createBatcher((state) => {
  applier.apply(state)
  channel.emit(FORCE_RE_RENDER)
})
const follower = connectFollower(channel, batcher.push)

export const decorators = [createDraftDecorator(applier, follower.get)]

// Before/after (3.3): a toolbar switch; it applies while a draft is selected.
export const globalTypes = {
  [COMPARE_GLOBAL]: {
    description: 'Theme builder: draw the story on the base theme and on the draft',
    toolbar: {
      title: 'Compare',
      icon: 'transfer',
      items: compareToolbarItems(),
      dynamicTitle: true,
    },
  },
}
export const initialGlobals = { [COMPARE_GLOBAL]: 'off' }
