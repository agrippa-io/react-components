import { describe, expect, it, vi } from 'vitest'
import { EVENTS } from './protocol'
import { publishThemes, subscribeThemes } from './themes'
import type { ChannelLike } from './protocol'

const makeChannel = (): ChannelLike => {
  const handlers = new Map<string, Set<(...a: any[]) => void>>()
  return {
    emit: (e, ...a) => handlers.get(e)?.forEach((h) => h(...a)),
    on: (e, h) => void (handlers.get(e) ?? handlers.set(e, new Set()).get(e)!).add(h),
    off: (e, h) => void handlers.get(e)?.delete(h),
  }
}

describe('themes over the channel', () => {
  it('sends the list on load and again on request', () => {
    const channel = makeChannel()
    const got = vi.fn()
    channel.on(EVENTS.THEMES, got)
    publishThemes(channel, () => [{ id: 'a' }, { id: 'saved' }])
    expect(got).toHaveBeenCalledTimes(1)
    channel.emit(EVENTS.REQUEST_THEMES)
    expect(got).toHaveBeenCalledTimes(2)
    expect(got).toHaveBeenLastCalledWith({ themes: [{ id: 'a' }, { id: 'saved' }] })
  })

  it('a manager that loads late gets the list by asking', () => {
    const channel = makeChannel()
    publishThemes(channel, () => [{ id: 'saved' }])
    const seen = vi.fn()
    const off = subscribeThemes(channel, seen)
    expect(seen).toHaveBeenCalledWith([{ id: 'saved' }])
    off()
    channel.emit(EVENTS.REQUEST_THEMES)
    expect(seen).toHaveBeenCalledTimes(1)
  })
})
