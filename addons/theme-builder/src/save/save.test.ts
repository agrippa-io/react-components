import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSaver, SAVE_EVENTS } from './save'

const fakeChannel = () => {
  const listeners = new Map<string, Set<(...a: any[]) => void>>()
  return {
    emit: vi.fn(),
    on: (e: string, l: (...a: any[]) => void) => {
      if (!listeners.has(e)) listeners.set(e, new Set())
      listeners.get(e)!.add(l)
    },
    off: (e: string, l: (...a: any[]) => void) => listeners.get(e)?.delete(l),
    fire: (e: string, p: unknown) => listeners.get(e)?.forEach((l) => l(p)),
    count: (e: string) => listeners.get(e)?.size ?? 0,
  }
}
const def = { id: 'acme', name: 'Acme', modes: { light: {}, dark: {} } }

afterEach(() => vi.useRealTimers())

describe('createSaver', () => {
  it('sends the request and resolves with the matching answer, without the request id', async () => {
    const ch = fakeChannel()
    const save = createSaver(ch)
    const p = save(def as any)
    expect(ch.emit).toHaveBeenCalledWith(SAVE_EVENTS.SAVE, {
      requestId: 'save-1',
      definition: def,
      confirm: false,
    })
    ch.fire(SAVE_EVENTS.SAVED, { requestId: 'other', ok: false, error: 'x' })
    expect(ch.count(SAVE_EVENTS.SAVED)).toBe(1)
    ch.fire(SAVE_EVENTS.SAVED, {
      requestId: 'save-1',
      ok: true,
      file: 'f',
      created: true,
      diff: 'd',
    })
    await expect(p).resolves.toEqual({ ok: true, file: 'f', created: true, diff: 'd' })
    expect(ch.count(SAVE_EVENTS.SAVED)).toBe(0)
    void save(def as any, true)
    expect(ch.emit).toHaveBeenLastCalledWith(
      SAVE_EVENTS.SAVE,
      expect.objectContaining({ requestId: 'save-2', confirm: true }),
    )
  })

  it('gives up when the server does not answer', async () => {
    vi.useFakeTimers()
    const ch = fakeChannel()
    const p = createSaver(ch, 50)(def as any)
    vi.advanceTimersByTime(60)
    await expect(p).resolves.toEqual({ ok: false, error: 'No answer from the Storybook server.' })
    expect(ch.count(SAVE_EVENTS.SAVED)).toBe(0)
  })

  it('uses the default timeout', async () => {
    vi.useFakeTimers()
    const p = createSaver(fakeChannel())(def as any)
    vi.advanceTimersByTime(10_001)
    await expect(p).resolves.toMatchObject({ ok: false })
  })
})
