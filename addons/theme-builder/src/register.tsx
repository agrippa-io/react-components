import React, { useEffect, useReducer } from 'react'
import { types } from 'storybook/manager-api'
import { ADDON_ID, PANEL_ID, PANEL_TITLE, TOOL_ID } from './constants'
import { connectOwner, subscribeThemes } from './channel'
import type { ChannelLike } from './channel'
import type { NewThemeContext } from './newtheme'
import { createSaver } from './save'
import { Panel } from './Panel'
import { createDrafts } from './drafts'
import { createStore } from './store'
import { draftFromHash } from './share'
import { DraftPicker, Tool, type PanelApi } from './Tool'

interface Registry {
  register: (id: string, callback: (api: PanelApi) => void) => void
  add: (id: string, addon: Record<string, unknown>) => void
  /** The browser channel to the preview. */
  channel: ChannelLike
  /** Ids of the themes a draft can build on (the draft itself excluded). */
  bases: () => string[]
  /**
   * Registers the theme definitions the preview sends (the manager bundle cannot load `src/themes/*.json`).
   * Without it the list is the manager's own.
   */
  loadThemes?: (themes: unknown[]) => void
  /** Registry access for "New from…". */
  newTheme?: () => NewThemeContext
  /** True when Storybook runs its dev server (the server channel exists); false for a static build. */
  serverPresent?: boolean
}

/** Registers the Theme panel and the toolbar tool that opens it. */
export const registerThemeBuilder = (registry: Registry) => {
  registry.register(ADDON_ID, (api) => {
    const bases = registry.bases()
    const listeners = new Set<() => void>()
    if (registry.loadThemes) {
      const load = registry.loadThemes
      subscribeThemes(registry.channel, (themes) => {
        load(themes)
        listeners.forEach((l) => l())
      })
    }
    // Re-renders the panel when the preview's themes arrive, so the base picker lists them.
    const Live = ({ children }: { children: (bases: string[]) => React.ReactNode }) => {
      const [, bump] = useReducer((n: number) => n + 1, 0)
      useEffect(() => {
        listeners.add(bump)
        return () => void listeners.delete(bump)
      }, [])
      return <>{children(registry.bases())}</>
    }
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
          <Live>
            {(current) => (
              <Panel
                store={store}
                bases={current}
                newTheme={registry.newTheme?.()}
                drafts={drafts}
                save={registry.serverPresent ? createSaver(registry.channel) : undefined}
                openStory={(id) => api.selectStory?.(id)}
              />
            )}
          </Live>
        ) : null,
    })
    registry.add(TOOL_ID, {
      type: types.TOOL,
      title: PANEL_TITLE,
      match: ({ viewMode }: { viewMode?: string }) => viewMode === 'story',
      render: () => <Tool api={api} />,
    })
    registry.add(`${TOOL_ID}-drafts`, {
      type: types.TOOL,
      title: 'Draft theme',
      match: ({ viewMode }: { viewMode?: string }) => viewMode === 'story',
      render: () => <DraftPicker store={store} drafts={drafts} />,
    })
  })
}
