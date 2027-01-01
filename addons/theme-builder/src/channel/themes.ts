import { EVENTS } from './protocol'
import type { ChannelLike, ThemesPayload } from './protocol'

/** Preview side: sends the registered theme definitions on load and whenever the manager asks. */
export const publishThemes = (channel: ChannelLike, list: () => unknown[]): (() => void) => {
  const send = () => channel.emit(EVENTS.THEMES, { themes: list() } satisfies ThemesPayload)
  channel.on(EVENTS.REQUEST_THEMES, send)
  send()
  return () => channel.off(EVENTS.REQUEST_THEMES, send)
}

/** Manager side: asks the preview for its themes and calls `onThemes` with each answer. */
export const subscribeThemes = (
  channel: ChannelLike,
  onThemes: (themes: unknown[]) => void,
): (() => void) => {
  const on = (payload: ThemesPayload) => onThemes(payload.themes)
  channel.on(EVENTS.THEMES, on)
  channel.emit(EVENTS.REQUEST_THEMES)
  return () => channel.off(EVENTS.THEMES, on)
}
