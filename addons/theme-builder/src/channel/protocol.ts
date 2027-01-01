import type { Draft } from '../draft'

const PREFIX = 'agrippa/theme-builder'

/** The events of the protocol (epic decision D4). */
export const EVENTS = {
  /** Manager to preview: the draft body changed. */
  DRAFT_CHANGED: `${PREFIX}/draft-changed`,
  /** Manager to preview: which draft is applied to the stories (`null`: none). */
  DRAFT_SELECTED: `${PREFIX}/draft-selected`,
  /** Preview to manager: "send me the current state" (sent on load). */
  REQUEST_STATE: `${PREFIX}/request-state`,
  /** Preview to manager: the draft built (`error: null`) or did not (the message; the last good theme stays). */
  DRAFT_ERROR: `${PREFIX}/draft-error`,
  /** Manager to preview: "send me the themes you have" (the manager bundle cannot load `src/themes/*.json`). */
  REQUEST_THEMES: `${PREFIX}/request-themes`,
  /** Preview to manager: the registered theme definitions (built-in and `src/themes`), sent on load and on request. */
  THEMES: `${PREFIX}/themes`,
} as const

export interface DraftChangedPayload {
  draft: Draft | null
}

export interface DraftSelectedPayload {
  id: string | null
}

export interface ThemesPayload {
  /** `ThemeDefinition`s as JSON; the manager validates nothing, it registers what the preview built. */
  themes: unknown[]
}

export interface DraftErrorPayload {
  id: string | null
  error: string | null
}

/** What the manager owns and the preview mirrors. */
export interface ThemeBuilderState {
  draft: Draft | null
  selectedId: string | null
}

export const emptyState: ThemeBuilderState = { draft: null, selectedId: null }

/** The part of Storybook's `Channel` the protocol uses (easy to fake in tests). */
export interface ChannelLike {
  emit: (event: string, ...args: any[]) => void
  on: (event: string, listener: (...args: any[]) => void) => void
  off: (event: string, listener: (...args: any[]) => void) => void
}
