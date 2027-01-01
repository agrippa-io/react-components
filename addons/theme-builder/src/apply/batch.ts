import type { ThemeBuilderState } from '../channel'

/** Schedules a callback for the next animation frame; returns a cancel function. */
export type FrameScheduler = (run: () => void) => () => void

/** `requestAnimationFrame` where there is one, else a 16 ms timer (tests, non-browser hosts). */
export const defaultScheduler: FrameScheduler = (run) => {
  if (typeof requestAnimationFrame === 'function') {
    const id = requestAnimationFrame(run)
    return () => cancelAnimationFrame(id)
  }
  const id = setTimeout(run, 16)
  return () => clearTimeout(id)
}

export interface Batcher {
  /** Remember the latest state; the first one in a frame schedules the flush. */
  push: (state: ThemeBuilderState) => void
  /** Run a pending flush now (used by tests and on dispose). */
  flush: () => void
  /** Drop a pending flush. */
  cancel: () => void
}

/**
 * Coalesces state changes per animation frame: however many arrive in one frame, `onBatch` runs
 * once with the last, so the theme is built once and the story redrawn once per batch.
 */
export const createBatcher = (
  onBatch: (state: ThemeBuilderState) => void,
  schedule: FrameScheduler = defaultScheduler,
): Batcher => {
  let pending: ThemeBuilderState | null = null
  let cancelFrame: (() => void) | null = null
  const flush = () => {
    cancelFrame?.()
    cancelFrame = null
    if (!pending) return
    const state = pending
    pending = null
    onBatch(state)
  }
  return {
    push: (state) => {
      pending = state
      cancelFrame ??= schedule(flush)
    },
    flush,
    cancel: () => {
      cancelFrame?.()
      cancelFrame = null
      pending = null
    },
  }
}
