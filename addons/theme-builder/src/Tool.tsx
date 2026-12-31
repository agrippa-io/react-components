import React from 'react'
import { IconButton } from 'storybook/internal/components'
import { PANEL_ID, PANEL_TITLE } from './constants'

export interface PanelApi {
  togglePanel: (toggle?: boolean) => void
  setSelectedPanel: (id: string) => void
  selectStory?: (storyId: string) => void
}

/** The toolbar tool: one button that shows the bottom panel and selects the Theme tab. */
export const Tool = ({ api }: { api: PanelApi }) => (
  <IconButton
    key="theme-builder-tool"
    title={`Open the ${PANEL_TITLE} panel`}
    aria-label={`Open the ${PANEL_TITLE} panel`}
    onClick={() => {
      api.togglePanel(true)
      api.setSelectedPanel(PANEL_ID)
    }}
  >
    {PANEL_TITLE}
  </IconButton>
)
