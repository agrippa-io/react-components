import type { ChannelLike } from '../channel'
import type { ThemeDefinition } from '../../../../src/theme/definition'

/** The events the preset's server side (`server.js`) listens to and answers with. */
export const SAVE_EVENTS = {
  SAVE: 'agrippa/theme-builder/save',
  SAVED: 'agrippa/theme-builder/saved',
} as const

export type SaveResult =
  | { ok: true; file: string; created: boolean; diff: string }
  /** The theme is one the apps use: ask, name the apps, then save again with `confirm`. */
  | { ok: false; confirm: { apps: string[] } }
  | { ok: false; error: string }

/** Sends a definition to the server side; `confirm` is the yes to overwrite a theme the apps use. */
export type Saver = (definition: ThemeDefinition, confirm?: boolean) => Promise<SaveResult>

export const SAVE_TIMEOUT_MS = 10_000

/** A saver over the server channel. Each request carries an id so an answer is matched to its call. */
export const createSaver = (channel: ChannelLike, timeoutMs = SAVE_TIMEOUT_MS): Saver => {
  let counter = 0
  return (definition, confirm = false) =>
    new Promise<SaveResult>((resolve) => {
      const requestId = `save-${++counter}`
      const finish = (result: SaveResult) => {
        clearTimeout(timer)
        channel.off(SAVE_EVENTS.SAVED, onSaved)
        resolve(result)
      }
      const onSaved = (payload: { requestId: string } & SaveResult) => {
        if (payload.requestId !== requestId) return
        const result: Partial<typeof payload> = { ...payload }
        delete result.requestId
        finish(result as SaveResult)
      }
      const timer = setTimeout(
        () => finish({ ok: false, error: 'No answer from the Storybook server.' }),
        timeoutMs,
      )
      channel.on(SAVE_EVENTS.SAVED, onSaved)
      channel.emit(SAVE_EVENTS.SAVE, { requestId, definition, confirm })
    })
}
