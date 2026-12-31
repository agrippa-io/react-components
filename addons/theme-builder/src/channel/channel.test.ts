import { describe, expect, it, vi } from 'vitest'
import { createDraft } from 'src/draft'
import { EVENTS, connectFollower, connectOwner, emptyState } from 'src/channel'
import type { ChannelLike } from 'src/channel'

const bus = (): ChannelLike => {
  const handlers = new Map<string, Set<(...a: any[]) => void>>()
  return {
    emit: (e, ...args) => handlers.get(e)?.forEach((h) => h(...args)),
    on: (e, h) => {
      if (!handlers.has(e)) handlers.set(e, new Set())
      handlers.get(e)!.add(h)
    },
    off: (e, h) => void handlers.get(e)?.delete(h),
  }
}

const draft = createDraft({ id: 'd', name: 'D', base: 'light' })

describe('channel protocol', () => {
  it('lets a late preview catch up through request-state', () => {
    const ch = bus()
    const owner = connectOwner(ch, { draft, selectedId: 'd' })
    const onChange = vi.fn()
    const follower = connectFollower(ch, onChange)
    expect(follower.get()).toEqual({ draft, selectedId: 'd' })
    expect(onChange).toHaveBeenCalledTimes(2)
    owner.dispose()
  })

  it('sends only what changed', () => {
    const ch = bus()
    const owner = connectOwner(ch)
    const spy = vi.fn()
    ch.on(EVENTS.DRAFT_CHANGED, spy)
    const sel = vi.fn()
    ch.on(EVENTS.DRAFT_SELECTED, sel)
    owner.publish({ draft, selectedId: null })
    expect(spy).toHaveBeenCalledWith({ draft })
    expect(sel).not.toHaveBeenCalled()
    owner.publish({ draft, selectedId: 'd' })
    expect(sel).toHaveBeenCalledWith({ id: 'd' })
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('mirrors live updates and stops after dispose', () => {
    const ch = bus()
    const owner = connectOwner(ch)
    const onChange = vi.fn()
    const follower = connectFollower(ch, onChange)
    expect(follower.get()).toEqual(emptyState)
    owner.publish({ draft, selectedId: 'd' })
    expect(follower.get()).toEqual({ draft, selectedId: 'd' })
    follower.dispose()
    owner.publish({ draft: null, selectedId: null })
    expect(follower.get().draft).toBe(draft)
    follower.request()
    owner.dispose()
    follower.request()
    expect(follower.get().draft).toBe(draft)
  })
})
