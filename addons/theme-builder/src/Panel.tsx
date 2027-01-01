import React, { useState, useSyncExternalStore } from 'react'
import { styled } from 'storybook/theming'
import type { Draft, Mode, Path } from './draft'
import { contrastTab } from './contrast'
import { componentsTab } from './components'
import { literalsTab } from './literals'
import { RawJson } from './raw'
import { shapeTab } from './shape'
import { tokensTab } from './tokens'
import { TransferBar } from './transfer'
import { SHEETS } from './constants'
import { PaletteEditor } from './editors/palette'
import { typographyTab } from './typography'
import { NewThemeDialog } from './newtheme'
import type { NewThemeContext } from './newtheme'
import { DraftsList } from './drafts'
import type { DraftRecord, Drafts } from './drafts'
import { createDraft, resolveDraft } from './draft'
import { DRAFT_ID, summarize } from './store'
import { SaveToRepo } from './save'
import { ShareLink } from './share'
import type { Saver } from './save'
import type { Store } from './store'

/** What an editor tab receives: the draft being edited and a way to change it. */
export interface EditorProps {
  draft: Draft
  mode: Mode
  /** Apply one edit (built from `setValue`, `resetValue`, ...) as one undo step. */
  edit: (edit: (draft: Draft) => Draft) => void
  /** Open another tab, optionally on a value (its draft path) the editor should show. */
  go?: (tabId: string, path?: Path) => void
  /** The path the last `go` named, for the editor to scroll to. */
  focus?: Path
}

/** A tab of the panel. The editors of slice 02 fill `render`. */
export interface EditorTab {
  id: string
  title: string
  render: (props: EditorProps) => React.ReactNode
}

/** The tabs of epic decision D5, one editor per tab. */
export const defaultTabs: EditorTab[] = [
  { id: 'palette', title: 'Palette', render: (props) => <PaletteEditor {...props} /> },
  typographyTab,
  shapeTab,
  tokensTab,
  componentsTab,
  { id: 'json', title: 'Raw JSON', render: (props) => <RawJson {...props} /> },
  contrastTab,
  literalsTab,
]

const Frame = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  color: theme.color.defaultText,
  fontSize: theme.typography.size.s2,
}))

const Bar = styled.div({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 8,
  padding: '8px 16px',
})

const Body = styled.div({ flex: 1, overflow: 'auto', padding: 16 })

export interface PanelProps {
  store: Store
  /** Ids of the themes the draft can build on. */
  bases: string[]
  tabs?: EditorTab[]
  /** Opens a story by id (a sheet shortcut). Without it the shortcuts are not shown. */
  openStory?: (storyId: string) => void
  /** Registry access for "New from…". Without it the button is not shown. */
  newTheme?: NewThemeContext
  /** The drafts kept in this browser. Without it the drafts list is not shown. */
  drafts?: Drafts
  /** Writes the theme to the repo over the server channel. Without it (a static Storybook) the button is not shown. */
  save?: Saver
}

/** The Theme panel: base theme, mode, undo, redo, reset, changed-values count and the editor tabs. */
export const Panel = ({
  store,
  bases,
  tabs = defaultTabs,
  openStory,
  newTheme,
  drafts,
  save,
}: PanelProps) => {
  const state = useSyncExternalStore(store.subscribe, store.get)
  const [active, setActive] = useState(tabs[0]?.id)
  const [creating, setCreating] = useState(false)
  const [focus, setFocus] = useState<Path | undefined>()
  const { history, mode } = state
  const { changed, canUndo, canRedo } = summarize(state)
  const [records, setRecords] = useState<DraftRecord[]>([])
  const [listOpen, setListOpen] = useState(false)
  const refresh = () => setRecords(drafts!.list())
  const current = tabs.find((t) => t.id === active) ?? tabs[0]
  const draft = history.present

  return (
    <Frame data-testid="theme-builder-panel">
      <Bar>
        <label>
          Base theme{' '}
          <select
            aria-label="Base theme"
            value={draft.base}
            onChange={(e) => store.dispatch({ type: 'base', base: e.target.value })}
          >
            {bases.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="Mode">
          {(['light', 'dark'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => store.dispatch({ type: 'mode', mode: m })}
            >
              {m}
            </button>
          ))}
        </div>
        <button type="button" disabled={!canUndo} onClick={() => store.dispatch({ type: 'undo' })}>
          Undo
        </button>
        <button type="button" disabled={!canRedo} onClick={() => store.dispatch({ type: 'redo' })}>
          Redo
        </button>
        <button
          type="button"
          disabled={changed === 0}
          onClick={() => store.dispatch({ type: 'reset' })}
        >
          Reset
        </button>
        {newTheme && (
          <button type="button" onClick={() => setCreating(true)}>
            New from…
          </button>
        )}
        <ShareLink draft={draft} />
        {save && <SaveToRepo definition={resolveDraft(draft)} save={save} />}
        <TransferBar
          draft={draft}
          bases={bases}
          load={(next) => store.dispatch({ type: 'edit', edit: () => next })}
        />
        {openStory && (
          <div role="group" aria-label="Sheets">
            Sheets:{' '}
            {SHEETS.map((sheet) => (
              <button key={sheet.id} type="button" onClick={() => openStory(sheet.storyId)}>
                {sheet.name}
              </button>
            ))}
          </div>
        )}
        {drafts && (
          <button
            type="button"
            aria-expanded={listOpen}
            onClick={() => {
              refresh()
              setListOpen(!listOpen)
            }}
          >
            Drafts
          </button>
        )}
        <span data-testid="theme-builder-count">
          {changed} changed {changed === 1 ? 'value' : 'values'}
        </span>
      </Bar>
      {creating && newTheme && (
        <NewThemeDialog
          {...newTheme}
          bases={bases}
          initialBase={draft.base}
          onStart={(next) => {
            store.dispatch({ type: 'new', draft: next })
            setCreating(false)
          }}
          onCancel={() => setCreating(false)}
        />
      )}
      {drafts && listOpen && (
        <div style={{ padding: '0 16px' }}>
          <DraftsList
            records={records}
            currentId={draft.id}
            onOpen={(id) => {
              const found = drafts.get(id)
              if (found) store.dispatch({ type: 'load', draft: found.draft })
              refresh()
            }}
            onDuplicate={(id) => {
              drafts.duplicate(id)
              refresh()
            }}
            onRename={(id, name) => {
              if (id === draft.id && name.trim()) {
                store.dispatch({ type: 'edit', edit: (d) => ({ ...d, name: name.trim() }) })
              } else drafts.rename(id, name)
              refresh()
            }}
            onDelete={(id) => {
              drafts.remove(id)
              if (id === draft.id)
                store.dispatch({
                  type: 'load',
                  draft: createDraft({ id: DRAFT_ID, name: 'Draft', base: draft.base }),
                })
              refresh()
            }}
          />
        </div>
      )}
      <div
        role="tablist"
        aria-label="Editors"
        style={{ display: 'flex', gap: 4, padding: '0 16px' }}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === current?.id}
            onClick={() => setActive(t.id)}
          >
            {t.title}
          </button>
        ))}
      </div>
      <Body role="tabpanel">
        {current?.render({
          draft,
          mode,
          edit: (edit) => store.dispatch({ type: 'edit', edit }),
          focus,
          go: (id, path) => {
            if (tabs.some((t) => t.id === id)) setActive(id)
            setFocus(path)
          },
        })}
      </Body>
    </Frame>
  )
}
