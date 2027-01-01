import { describe, expect, it, vi } from 'vitest'
import type { ThemeBuilderState } from '../channel'
import { createBatcher, defaultScheduler } from './batch'
import type { FrameScheduler } from './batch'

const s = (selectedId: string): ThemeBuilderState => ({ draft: null, selectedId })

const manual = () => {
  let queued: (() => void) | null = null
  const cancel = vi.fn(() => {
    queued = null
  })
  const schedule: FrameScheduler = (run) => {
    queued = run
    return cancel
  }
  return { schedule, cancel, frame: () => queued?.() }
}

describe('createBatcher', () => {
  it('runs once per frame with the last state', () => {
    const onBatch = vi.fn()
    const m = manual()
    const b = createBatcher(onBatch, m.schedule)
    b.push(s('a'))
    b.push(s('b'))
    b.push(s('c'))
    expect(onBatch).not.toHaveBeenCalled()
    m.frame()
    expect(onBatch).toHaveBeenCalledTimes(1)
    expect(onBatch).toHaveBeenCalledWith(s('c'))
  })

  it('starts a new batch after a flush', () => {
    const onBatch = vi.fn()
    const m = manual()
    const b = createBatcher(onBatch, m.schedule)
    b.push(s('a'))
    m.frame()
    b.push(s('b'))
    m.frame()
    expect(onBatch.mock.calls.map((c) => c[0].selectedId)).toEqual(['a', 'b'])
  })

  it('flush runs a pending batch now, and does nothing when empty', () => {
    const onBatch = vi.fn()
    const b = createBatcher(onBatch, manual().schedule)
    b.flush()
    expect(onBatch).not.toHaveBeenCalled()
    b.push(s('a'))
    b.flush()
    expect(onBatch).toHaveBeenCalledTimes(1)
  })

  it('cancel drops the pending batch', () => {
    const onBatch = vi.fn()
    const m = manual()
    const b = createBatcher(onBatch, m.schedule)
    b.push(s('a'))
    b.cancel()
    m.frame()
    expect(onBatch).not.toHaveBeenCalled()
    expect(m.cancel).toHaveBeenCalled()
  })
})

describe('defaultScheduler', () => {
  it('uses requestAnimationFrame when present and can cancel', () => {
    const raf = vi.fn(() => 7)
    const caf = vi.fn()
    vi.stubGlobal('requestAnimationFrame', raf)
    vi.stubGlobal('cancelAnimationFrame', caf)
    defaultScheduler(() => {})()
    expect(raf).toHaveBeenCalled()
    expect(caf).toHaveBeenCalledWith(7)
    vi.unstubAllGlobals()
  })

  it('falls back to a timer', () => {
    vi.useFakeTimers()
    vi.stubGlobal('requestAnimationFrame', undefined)
    const run = vi.fn()
    defaultScheduler(run)
    vi.advanceTimersByTime(20)
    expect(run).toHaveBeenCalledTimes(1)
    const run2 = vi.fn()
    defaultScheduler(run2)()
    vi.advanceTimersByTime(20)
    expect(run2).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })
})
