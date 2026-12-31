import React from 'react'
import { types } from 'storybook/manager-api'
import { ADDON_ID, PANEL_ID, PANEL_TITLE, TOOL_ID } from './constants'
import { Panel } from './Panel'
import { Tool, type PanelApi } from './Tool'

interface Registry {
  register: (id: string, callback: (api: PanelApi) => void) => void
  add: (id: string, addon: Record<string, unknown>) => void
}

/** Registers the Theme panel and the toolbar tool that opens it. */
export const registerThemeBuilder = (registry: Registry) => {
  registry.register(ADDON_ID, (api) => {
    registry.add(PANEL_ID, {
      type: types.PANEL,
      title: PANEL_TITLE,
      render: ({ active }: { active?: boolean }) => (active ? <Panel /> : null),
    })
    registry.add(TOOL_ID, {
      type: types.TOOL,
      title: PANEL_TITLE,
      match: ({ viewMode }: { viewMode?: string }) => viewMode === 'story',
      render: () => <Tool api={api} />,
    })
  })
}
