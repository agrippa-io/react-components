import { formatRunDuration } from './format'
import type { RunRow } from './types'

/** How long the run took, or has taken so far when it is still going (measured to the ISO `now`). */
export const runDuration = (run: Pick<RunRow, 'createdAt' | 'finishedAt'>, now: string): string =>
  formatRunDuration(
    (run.finishedAt ? new Date(run.finishedAt).getTime() : new Date(now).getTime()) -
      new Date(run.createdAt).getTime(),
  )
