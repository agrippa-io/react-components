import React from 'react'
import { IconButton } from 'storybook/internal/components'
import { PANEL_ID, PANEL_TITLE } from './constants'
import type { Drafts } from './drafts'
import type { Store } from './store'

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

/**
 * The toolbar's draft list (fu-1). Storybook's `globalTypes` items are fixed when it loads, so
 * the drafts get their own control, read from local storage on every render and redrawn when
 * the store changes (a save, a rename, a new draft). Choosing one loads it as the selected draft.
 */
export const DraftPicker = ({ store, drafts }: { store: Store; drafts: Drafts }) => {
  const [, refresh] = React.useReducer((n: number) => n + 1, 0)
  React.useEffect(() => store.subscribe(refresh), [store])
  const records = drafts.list()
  const current = store.get().history.present.id
  return (
    <select
      data-testid="theme-builder-draft-picker"
      aria-label="Draft theme"
      title="Draft theme"
      value={current}
      onFocus={refresh}
      onChange={(e) => {
        const record = drafts.get(e.target.value)
        if (record) store.dispatch({ type: 'load', draft: record.draft })
      }}
    >
      {records.some((r) => r.draft.id === current) ? null : (
        <option value={current}>{store.get().history.present.name}</option>
      )}
      {records.map((r) => (
        <option key={r.draft.id} value={r.draft.id}>
          {r.draft.name}
        </option>
      ))}
    </select>
  )
}
