import type {
  ContributionDayItem,
  ContributionKind,
  ContributionLimitDayItem,
  ContributionRange,
  ContributionRangeKind,
} from '../../types'

/** The kinds of delivered work the graph counts, in the order they are listed. */
export const KINDS = [
  'pr_commit',
  'pr_merge',
  'epic_created',
  'plan_change',
  'epic_completed',
  'slice_completed',
  'step_completed',
  'deployment',
  'npm_approval',
] as const satisfies readonly ContributionKind[]
export type Kind = ContributionKind
export type KindCounts = Record<Kind, number>

export const KIND_LABEL: Record<Kind, string> = {
  pr_commit: 'Commits to PRs',
  pr_merge: 'PRs merged',
  epic_created: 'Epics created',
  plan_change: 'Epics, slices and steps added or revised',
  epic_completed: 'Epics completed',
  slice_completed: 'Slices completed',
  step_completed: 'Steps completed',
  deployment: 'Deployments',
  npm_approval: 'npm releases approved',
}

export const noKinds = (): KindCounts => Object.fromEntries(KINDS.map((k) => [k, 0])) as KindCounts

/** The periods the contribution graph can span. */
/** The Year period's default choice: the 12 months up to today, not a calendar year. */
export const ROLLING_LABEL = 'Last 12 months'

/**
 * The calendar years the Year menu offers, newest first: the ones with
 * contributions, never one after today's, plus the year on screen.
 */
export function yearChoices(years: readonly number[], today: Date, selected?: number): number[] {
  const known = years.filter((y) => Number.isInteger(y) && y <= today.getFullYear())
  return [...new Set(selected === undefined ? known : [...known, selected])].sort((a, b) => b - a)
}

export const RANGES = ['ytd', 'year', 'month', 'week'] as const
export type RangeKind = ContributionRangeKind

export const RANGE_LABEL: Record<RangeKind, string> = {
  ytd: 'Year to date',
  year: 'Year',
  month: 'Month',
  week: 'Week',
}

const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** YYYY-MM-DD → local midnight. */
const parseDay = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/** The local calendar day of `today`: a YYYY-MM-DD as it is, an ISO time in the viewer's zone. */
export const localDay = (today: string): Date =>
  /^\d{4}-\d{2}-\d{2}$/.test(today) ? parseDay(today) : parseDay(isoDay(new Date(today)))

export interface Cell {
  date: string
  count: number
  /** The day's contributions by kind (every kind, zero included). */
  kinds: KindCounts
  /** 0 = none, 1–4 = darker with more contributions. */
  level: 0 | 1 | 2 | 3 | 4
  /** After today: drawn faded, never counted. */
  future: boolean
  /**
   * Lost to the AI credit limit: set only on a past day with no work at all
   * (count 0); a day with any work shows its usual level.
   */
  limited: ContributionLimitDayItem | null
}

export interface Grid {
  /** Columns of 7 (Sunday first); null pads the first and last week outside the range. */
  weeks: (Cell | null)[][]
  /** A month label over the column where that month starts. */
  months: { column: number; label: string }[]
  total: number
  /** The period's contributions by kind (every kind, zero included). */
  byKind: KindCounts
  max: number
  busiest: Cell | null
  activeDays: number
  /** Days drawn red: lost to the AI credit limit, no work done. */
  limitedDays: number
}

/** Level for a count, relative to the busiest day (GitHub-style quartiles of the max). */
export function levelOf(count: number, max: number): Cell['level'] {
  if (count <= 0 || max <= 0) return 0
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4))) as Cell['level']
}

/**
 * Lays the range out as week columns × weekday rows, with counts from `days`
 * and the days lost to the AI credit limit from `limitDays`.
 */
export function buildGrid(
  range: Pick<ContributionRange, 'from' | 'to'>,
  days: ContributionDayItem[],
  today: Date,
  limitDays: ContributionLimitDayItem[] = [],
): Grid {
  const counts = new Map(days.map((d) => [d.date, d.count]))
  const kindsOf = new Map(days.map((d) => [d.date, d.kinds]))
  const byKind = noKinds()
  const limits = new Map(limitDays.map((d) => [d.date, d]))
  const from = parseDay(range.from)
  const to = parseDay(range.to)
  const todayIso = isoDay(today)
  const inRange = [...counts].filter(([d]) => d >= range.from && d <= range.to && d <= todayIso)
  const max = inRange.reduce((m, [, c]) => Math.max(m, c), 0)

  const weeks: (Cell | null)[][] = []
  const months: Grid['months'] = []
  let busiest: Cell | null = null
  let total = 0
  let activeDays = 0
  let limitedDays = 0
  for (let start = addDays(from, -from.getDay()); start <= to; start = addDays(start, 7)) {
    const column: (Cell | null)[] = []
    for (let i = 0; i < 7; i++) {
      const d = addDays(start, i)
      if (d < from || d > to) {
        column.push(null)
        continue
      }
      const date = isoDay(d)
      const future = date > todayIso
      const count = future ? 0 : (counts.get(date) ?? 0)
      const limited = !future && count === 0 ? (limits.get(date) ?? null) : null
      const kinds = { ...noKinds(), ...(!future && kindsOf.get(date)) }
      const cell: Cell = { date, count, kinds, level: levelOf(count, max), future, limited }
      column.push(cell)
      total += count
      for (const k of KINDS) byKind[k] += kinds[k]
      if (count) activeDays++
      if (limited) limitedDays++
      if (count && (!busiest || count > busiest.count)) busiest = cell
      if (d.getDate() === 1 || (weeks.length === 0 && column.filter(Boolean).length === 1)) {
        months.push({
          column: weeks.length,
          label: d.toLocaleDateString('en-US', { month: 'short' }),
        })
      }
    }
    weeks.push(column)
  }
  // Two labels in one column (the range starts late in a month): keep the later.
  const deduped = months.filter((m, i) => months[i + 1]?.column !== m.column)
  return { weeks, months: deduped, total, byKind, max, busiest, activeDays, limitedDays }
}

/** "Thu, Nov 19, 2026" */
export const longDate = (iso: string) =>
  parseDay(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

export const contributions = (n: number) =>
  `${n.toLocaleString('en-US')} ${n === 1 ? 'contribution' : 'contributions'}`

/** A cell's one-line description: its contributions, upcoming, or why there were none. */
export function cellTitle(c: Cell): string {
  if (c.future) return `${longDate(c.date)} (upcoming)`
  if (c.limited)
    return `No work on ${longDate(c.date)}: AI credit limit reached${c.limited.note ? ` (${c.limited.note})` : ''}`
  return `${contributions(c.count)} on ${longDate(c.date)}`
}

/** The kinds with any contributions, in listing order, for a day's popout. */
export const kindRows = (kinds: KindCounts): { kind: Kind; label: string; count: number }[] =>
  KINDS.filter((k) => kinds[k] > 0).map((k) => ({ kind: k, label: KIND_LABEL[k], count: kinds[k] }))
