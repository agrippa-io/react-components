import type { JobStateKey, RunJobCounts, RunRow, RunStateKey, ToneKey } from './types'

/** A run state's label and pill tone. */
export const RUN_STATE_LABEL: Record<RunStateKey, { label: string; tone: ToneKey }> = {
  running: { label: 'Running', tone: 'wip' },
  finished: { label: 'Finished', tone: 'done' },
  failed: { label: 'Failed', tone: 'blocked' },
}

/** A job state's label and pill tone. */
export const JOB_STATE_LABEL: Record<JobStateKey, { label: string; tone: ToneKey }> = {
  pending: { label: 'Pending', tone: 'plan' },
  running: { label: 'Running', tone: 'wip' },
  finished: { label: 'Finished', tone: 'done' },
  failed: { label: 'Failed', tone: 'blocked' },
}

/** A run's jobs by state, plus the total. */
export const jobTotals = (jobs: RunJobCounts) => ({
  ...jobs,
  total: jobs.pending + jobs.running + jobs.finished + jobs.failed,
})

/** "3/7 jobs finished · 1 running · 1 failed": only the counts that are not zero after the first. */
export function jobSummary(run: Pick<RunRow, 'jobs'>): string {
  const { running, finished, failed, pending, total } = jobTotals(run.jobs)
  if (!total) return 'No jobs yet'
  return [
    `${finished}/${total} jobs finished`,
    running && `${running} running`,
    failed && `${failed} failed`,
    pending && `${pending} pending`,
  ]
    .filter(Boolean)
    .join(' · ')
}

/** "45s", "12m", "1h 05m", "2d 3h": coarse, for a table. */
export function formatRunDuration(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ${String(m % 60).padStart(2, '0')}m`
  return `${Math.floor(h / 24)}d ${h % 24}h`
}

/** How long the run took, or has taken so far when it is still going (measured to the ISO `now`). */
export const runDuration = (run: Pick<RunRow, 'createdAt' | 'finishedAt'>, now: string): string =>
  formatRunDuration(
    (run.finishedAt ? new Date(run.finishedAt).getTime() : new Date(now).getTime()) -
      new Date(run.createdAt).getTime(),
  )
