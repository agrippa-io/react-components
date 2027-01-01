import type { Owner } from '../channel'
import {
  canRedo,
  canUndo,
  commit,
  createDraft,
  createHistory,
  diffFromBase,
  redo,
  undo,
} from '../draft'
import type { Draft, History, Mode } from '../draft'
import type { Drafts } from '../drafts'

export const DRAFT_ID = 'draft'

/** What the panel shows: the draft with its undo history, and the mode being edited. */
export interface PanelState {
  history: History
  mode: Mode
}

export type Action =
  | { type: 'base'; base: string }
  | { type: 'mode'; mode: Mode }
  | { type: 'edit'; edit: (draft: Draft) => Draft }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset' }
  | { type: 'new'; draft: Draft }
  /** Replace the draft (opened from the drafts list) and start its history afresh. */
  | { type: 'load'; draft: Draft }

export const initialState = (base: string): PanelState => ({
  history: createHistory(createDraft({ id: DRAFT_ID, name: 'Draft', base })),
  mode: 'light',
})

export const reduce = (state: PanelState, action: Action): PanelState => {
  const next = step(state, action)
  return next.history === state.history && next.mode === state.mode ? state : next
}

const step = (state: PanelState, action: Action): PanelState => {
  switch (action.type) {
    case 'base':
      return {
        ...state,
        history: commit(state.history, (d) => ({ ...d, base: action.base })),
      }
    case 'mode':
      return { ...state, mode: action.mode }
    case 'edit':
      return { ...state, history: commit(state.history, action.edit) }
    case 'undo':
      return { ...state, history: undo(state.history) }
    case 'redo':
      return { ...state, history: redo(state.history) }
    case 'new':
      return { ...state, mode: 'light', history: createHistory(action.draft) }
    case 'load':
      return { ...state, history: createHistory(action.draft) }
    case 'reset':
      return {
        ...state,
        history: commit(state.history, (d) =>
          createDraft({ id: d.id, name: d.name, base: d.base }),
        ),
      }
  }
}

/** Numbers the toolbar shows, derived from the state. */
export const summarize = (state: PanelState) => ({
  changed: diffFromBase(state.history.present).length,
  canUndo: canUndo(state.history),
  canRedo: canRedo(state.history),
})

export interface Store {
  get: () => PanelState
  subscribe: (listener: () => void) => () => void
  dispatch: (action: Action) => void
}

/**
 * Holds the panel state outside React, so it survives the panel tab being closed, and
 * publishes the draft to the preview whenever it changes. Publishes once at the start so
 * a preview that loads first gets the draft.
 */
export const createStore = (base: string, owner: Owner, drafts?: Drafts): Store => {
  let state = initialState(base)
  const latest = drafts?.list()[0]
  if (latest) state = { ...state, history: createHistory(latest.draft) }
  const listeners = new Set<() => void>()
  const publish = () =>
    owner.publish({ draft: state.history.present, selectedId: state.history.present.id })
  publish()
  return {
    get: () => state,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    dispatch: (action) => {
      const next = reduce(state, action)
      if (next === state) return
      const draftChanged = next.history.present !== state.history.present
      state = next
      if (draftChanged) {
        if (action.type !== 'load') drafts?.save(state.history.present)
        publish()
      }
      listeners.forEach((l) => l())
    },
  }
}
