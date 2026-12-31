import { createDesignTheme, getThemeDefinition, registerTheme } from '../../../../src/theme'
import { resolveDraft } from '../draft'
import { EVENTS } from '../channel'
import type { ChannelLike, DraftErrorPayload, ThemeBuilderState } from '../channel'

/** The suffix the selector shows after a draft's name. */
export const DRAFT_SUFFIX = ' (draft)'

// Ids this module registered: a draft may replace its own earlier build, never a built-in theme.
const registered = new Set<string>()

export interface Applier {
  /** Build the draft in both modes; on success register it, on failure keep the last good theme. */
  apply: (state: ThemeBuilderState) => void
  /** The id to render with: the selected draft once a good build of it is registered, else `null`. */
  activeId: (state: ThemeBuilderState) => string | null
}

const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e))

/**
 * Preview side of the draft: builds the resolved draft with `createDesignTheme`, registers it so
 * the selector can list it as "<name> (draft)", and tells the panel when a build failed.
 * `onApplied` runs after a successful registration (the caller re-renders the story).
 */
export const createApplier = (channel: ChannelLike, onApplied: () => void = () => {}): Applier => {
  const report = (id: string | null, error: string | null) =>
    channel.emit(EVENTS.DRAFT_ERROR, { id, error } satisfies DraftErrorPayload)

  return {
    apply: ({ draft }) => {
      if (!draft) return report(null, null)
      try {
        if (getThemeDefinition(draft.id) && !registered.has(draft.id)) {
          throw new Error(`"${draft.id}" is the id of a built-in theme; give the draft its own id`)
        }
        if (!getThemeDefinition(draft.base)) {
          throw new Error(`The base theme "${draft.base}" is not registered`)
        }
        const definition = resolveDraft(draft)
        const options = { resolve: getThemeDefinition }
        // Build both modes first so a bad value never reaches the registry.
        createDesignTheme(definition, 'light', options)
        createDesignTheme(definition, 'dark', options)
        registerTheme({ ...definition, name: `${draft.name}${DRAFT_SUFFIX}` })
        registered.add(draft.id)
      } catch (e) {
        return report(draft.id, messageOf(e))
      }
      report(draft.id, null)
      onApplied()
    },
    activeId: ({ draft, selectedId }) =>
      draft && selectedId === draft.id && registered.has(draft.id) ? draft.id : null,
  }
}
