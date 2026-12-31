import { EVENTS, emptyState } from 'src/channel/protocol'
import type {
  ChannelLike,
  DraftChangedPayload,
  DraftSelectedPayload,
  ThemeBuilderState,
} from 'src/channel/protocol'

const sendState = (channel: ChannelLike, state: ThemeBuilderState) => {
  channel.emit(EVENTS.DRAFT_CHANGED, { draft: state.draft } satisfies DraftChangedPayload)
  channel.emit(EVENTS.DRAFT_SELECTED, { id: state.selectedId } satisfies DraftSelectedPayload)
}

export interface Owner {
  /** Replace the state and tell the preview what changed. */
  publish: (next: ThemeBuilderState) => void
  dispose: () => void
}

/**
 * Manager side: owns the draft. Answers a `REQUEST_STATE` with the current state, so a preview
 * that loads late (or reloads) catches up. Emits only the events whose part changed.
 */
export const connectOwner = (
  channel: ChannelLike,
  initial: ThemeBuilderState = emptyState,
): Owner => {
  let state = initial
  const onRequest = () => sendState(channel, state)
  channel.on(EVENTS.REQUEST_STATE, onRequest)
  return {
    publish: (next) => {
      const previous = state
      state = next
      if (next.draft !== previous.draft) {
        channel.emit(EVENTS.DRAFT_CHANGED, { draft: next.draft } satisfies DraftChangedPayload)
      }
      if (next.selectedId !== previous.selectedId) {
        channel.emit(EVENTS.DRAFT_SELECTED, { id: next.selectedId } satisfies DraftSelectedPayload)
      }
    },
    dispose: () => channel.off(EVENTS.REQUEST_STATE, onRequest),
  }
}

export interface Follower {
  /** The last state received (empty until the manager answers). */
  get: () => ThemeBuilderState
  /** Ask the manager again. */
  request: () => void
  dispose: () => void
}

/** Preview side: mirrors the manager's state, calls `onChange` on each update and asks for it on load. */
export const connectFollower = (
  channel: ChannelLike,
  onChange: (state: ThemeBuilderState) => void,
): Follower => {
  let state = emptyState
  const update = (next: ThemeBuilderState) => {
    state = next
    onChange(state)
  }
  const onDraft = (payload: DraftChangedPayload) => update({ ...state, draft: payload.draft })
  const onSelected = (payload: DraftSelectedPayload) => update({ ...state, selectedId: payload.id })
  channel.on(EVENTS.DRAFT_CHANGED, onDraft)
  channel.on(EVENTS.DRAFT_SELECTED, onSelected)
  const request = () => channel.emit(EVENTS.REQUEST_STATE)
  request()
  return {
    get: () => state,
    request,
    dispose: () => {
      channel.off(EVENTS.DRAFT_CHANGED, onDraft)
      channel.off(EVENTS.DRAFT_SELECTED, onSelected)
    },
  }
}
