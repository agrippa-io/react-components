import type { ProposalProgressModel } from './types'

/** "Nov 21, 2026" in the viewer's locale. */
export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' })

/** "Nov 21, 2026, 3:04 PM" in the viewer's locale. */
export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

/** 83 → "1h 23m", 2963 → "2d 1h 23m": every unit present, sign dropped. */
export function formatDurationExact(minutes: number): string {
  const total = Math.abs(Math.round(minutes))
  if (!total) return '0m'
  const d = Math.floor(total / 1440)
  const h = Math.floor((total % 1440) / 60)
  const m = total % 60
  return [d && `${d}d`, h && `${h}h`, m && `${m}m`].filter(Boolean).join(' ')
}

/** Estimated ÷ actual, or null when either is missing. */
export const productivity = (value: { estimated: number; actual: number }): number | null =>
  value.actual > 0 && value.estimated > 0 ? value.estimated / value.actual : null

/** 1.664 → "1.7x", null → "—". */
export const formatProductivity = (ratio: number | null): string =>
  ratio === null ? '—' : `${ratio.toFixed(1)}x`

/** What a running proposal is doing, in words. */
export function proposalProgressText(progress: ProposalProgressModel | null): string {
  if (!progress || progress.phase === 'queued') return 'Starting the audit…'
  if (progress.phase === 'saving') return 'Saving the report…'
  const what = progress.phase === 'scanning' ? 'Scanning repos' : 'Running checks'
  const count = progress.total ? ` · ${progress.done} of ${progress.total}` : ''
  return `${what}${count}${progress.current ? ` · ${progress.current}` : ''}`
}

/** 0-100 for a determinate bar (scanning is the first half); null while nothing is counted. */
export function proposalProgressPercent(progress: ProposalProgressModel | null): number | null {
  if (!progress || progress.phase === 'queued') return null
  if (progress.phase === 'saving') return 100
  if (!progress.total) return null
  const share = Math.min(1, progress.done / progress.total)
  return Math.round(progress.phase === 'scanning' ? share * 50 : 50 + share * 50)
}

/** 45 → "45m", 200 → "3h 20m", 3000 → "2d 2h" (24 h days of agent time). */
export function formatMinutes(minutes: number): string {
  if (minutes <= 0) return '0m'
  const d = Math.floor(minutes / 1440)
  const h = Math.floor((minutes % 1440) / 60)
  const m = minutes % 60
  if (d) return h ? `${d}d ${h}h` : `${d}d`
  if (h) return m ? `${h}h ${m}m` : `${h}h`
  return `${m}m`
}

/** How long ago `iso` was: "5m ago", "3h ago" (up to two days), "2d ago". */
export function since(iso: string, now = Date.now()): string {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000))
  if (m < 60) return `${m}m ago`
  if (m < 48 * 60) return `${Math.floor(m / 60)}h ago`
  return `${Math.floor(m / 1440)}d ago`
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

/** "40 s", "12 min", "1 h 05 min": a length of time to read at a glance. */
export function formatSpan(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds))
  if (s < 60) return `${s} s`
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min`
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`
}

/** "3/7 jobs finished · 1 running · 1 failed": only the counts that are not zero after the first. */
export function jobSummary(jobs: {
  pending: number
  running: number
  finished: number
  failed: number
}): string {
  const { pending, running, finished, failed } = jobs
  const total = pending + running + finished + failed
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
