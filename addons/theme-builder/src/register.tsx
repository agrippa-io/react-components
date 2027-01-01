import React from 'react'
import { types } from 'storybook/manager-api'
import { ADDON_ID, PANEL_ID, PANEL_TITLE, TOOL_ID } from './constants'
import { connectOwner } from './channel'
import type { ChannelLike } from './channel'
import type { NewThemeContext } from './newtheme'
import { createSaver } from './save'
import { Panel } from './Panel'
import { createDrafts } from './drafts'
import { createStore } from './store'
import { draftFromHash } from './share'
import { Tool, type PanelApi } from './Tool'

interface Registry {
  register: (id: string, callback: (api: PanelApi) => void) => void
  add: (id: string, addon: Record<string, unknown>) => void
  /** The browser channel to the preview. */
  channel: ChannelLike
  /** Ids of the themes a draft can build on (the draft itself excluded). */
  bases: () => string[]
  /** Registry access for "New from…". */
  newTheme?: () => NewThemeContext
  /** True when Storybook runs its dev server (the server channel exists); false for a static build. */
  serverPresent?: boolean
}

/** Registers the Theme panel and the toolbar tool that opens it. */
export const registerThemeBuilder = (registry: Registry) => {
  registry.register(ADDON_ID, (api) => {
    const bases = registry.bases()
    const drafts = createDrafts(window.localStorage)
    const store = createStore(bases[0], connectOwner(registry.channel), drafts)
    // A share link: load the draft it carries as a draft of this browser, then drop the hash.
    void draftFromHash(window.location.hash, new Set(drafts.list().map((r) => r.draft.id))).then(
      (shared) => {
        if (!shared) return
        drafts.save(shared)
        store.dispatch({ type: 'load', draft: shared })
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
      },
    )
    registry.add(PANEL_ID, {
      type: types.PANEL,
      title: PANEL_TITLE,
      render: ({ active }: { active?: boolean }) =>
        active ? (
          <Panel
            store={store}
            bases={bases}
            newTheme={registry.newTheme?.()}
            drafts={drafts}
            save={registry.serverPresent ? createSaver(registry.channel) : undefined}
            openStory={(id) => api.selectStory?.(id)}
          />
        ) : null,
    })
    registry.add(TOOL_ID, {
      type: types.TOOL,
      title: PANEL_TITLE,
      match: ({ viewMode }: { viewMode?: string }) => viewMode === 'story',
      render: () => <Tool api={api} />,
    })
  })
}
