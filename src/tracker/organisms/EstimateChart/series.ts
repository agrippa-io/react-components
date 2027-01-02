import type {
  EstimateChartStageItem as TimingStage,
  EstimateChartStepItem as TimingStep,
} from '../../types'

/**
 * Estimate against actual time, as two cumulative lines over time.
 *
 * Each finished piece of work (a done leaf step, or a done stage with no
 * steps) moves both lines at the moment it finished:
 *   - the **estimated** line goes up by its estimate, and
 *   - the **actual** line becomes the time the finished work so far was
 *     really worked on: idle time left out (`workedSpans`), and work that ran
 *     in parallel (steps, stages, epics) counted once, not summed.
 * The two lines only move together, so where actual sits above estimated the
 * finished work ran over its estimate, and below it ran under. Work still in
 * progress is not counted until it finishes.
 *
 * Work with no estimate of its own (and no stage estimate to share) counts at
 * `defaultStepMinutes`, the planning pace per step the app uses elsewhere;
 * `defaulted` says how many steps that was. Pure: exported for unit tests.
 */

export interface TimePoint {
  /** Epoch ms. */
  at: number
  /** Cumulative estimated minutes of the work finished by `at`. */
  estimated: number
  /** Cumulative actual minutes of the work finished by `at`. */
  actual: number
  /** What finished here (empty for the start and end points). */
  finished: string[]
}

export interface StageMarker {
  at: number
  kind: 'start' | 'finish'
  stage: string
  title: string
}

export interface StageTotals {
  key: string
  title: string
  estimateMinutes: number
  /** Minutes its finished work was worked on (idle time left out, parallel steps counted once). */
  actualMinutes: number
  /** Estimated minutes of its finished work. */
  finishedEstimateMinutes: number
  startedAt: string | null
  finishedAt: string | null
}

export interface EstimateSeries {
  points: TimePoint[]
  markers: StageMarker[]
  stages: StageTotals[]
  /** Every stage's estimate (its own, else its steps', unestimated steps at the default), left-out stages aside. */
  totalEstimate: number
  start: number
  end: number
  /** Steps (or step-less stages) with no estimate that count at the default pace. */
  defaulted: number
  /** Steps started but not finished: not counted yet. */
  running: number
}

/** A span of work, in epoch ms. */
export interface Interval {
  from: number
  to: number
}

/**
 * When finished (or, up to `now`, unfinished) work was worked on: the spans the
 * service found, which leave out idle time such as a night stopped at a usage
 * limit. A service that doesn't send them: all the time from start to finish.
 * No start recorded, or one after the finish: no measurable time. Pure.
 */
export function workedIntervals(
  work: {
    startedAt: string | null
    finishedAt: string | null
    workedSpans?: { from: string; to: string }[]
  },
  now: number,
): Interval[] {
  if (!work.startedAt) return []
  if (work.workedSpans)
    return work.workedSpans.map((s) => ({ from: Date.parse(s.from), to: Date.parse(s.to) }))
  const to = work.finishedAt ? Date.parse(work.finishedAt) : now
  return [{ from: Math.min(Date.parse(work.startedAt), to), to }]
}

/** Minutes covered by the spans: overlapping time counts once. Pure. */
export function coveredMinutes(spans: Interval[]): number {
  const sorted = [...spans].sort((a, b) => a.from - b.from)
  let total = 0
  let end = -Infinity
  for (const { from, to } of sorted) {
    if (to <= end) continue
    total += to - Math.max(from, end)
    end = to
  }
  return total / 60_000
}

/**
 * The estimate each step is credited with. Steps' own estimates, unless the
 * stage has its own: then it is shared out by the steps' estimates when every
 * step has one, else evenly.
 */
export function stepCredits(stage: TimingStage, defaultStepMinutes: number): number[] {
  const own = stage.estimateSource === 'stage' ? stage.estimateMinutes : null
  if (own === null) return stage.steps.map((s) => s.estimateMinutes ?? defaultStepMinutes)
  const sum = stage.steps.reduce((n, s) => n + (s.estimateMinutes ?? 0), 0)
  const allEstimated = stage.steps.every((s) => s.estimateMinutes !== null)
  return stage.steps.map((s) =>
    allEstimated && sum > 0 ? (s.estimateMinutes! / sum) * own : own / stage.steps.length,
  )
}

/** A stage's estimate: its own, else its steps' with unestimated ones at the default, else one step's worth. */
export function stageTotalEstimate(stage: TimingStage, defaultStepMinutes: number): number {
  if (stage.estimateSource === 'stage' && stage.estimateMinutes !== null)
    return stage.estimateMinutes
  if (!stage.steps.length) return defaultStepMinutes
  return stage.steps.reduce((n, s) => n + (s.estimateMinutes ?? defaultStepMinutes), 0)
}

/** How many of the stage's steps (or the stage itself, with none) fall back to the default pace. */
const defaultedIn = (stage: TimingStage) =>
  stage.estimateSource === 'stage' && stage.estimateMinutes !== null
    ? 0
    : stage.steps.length
      ? stage.steps.filter((s) => s.estimateMinutes === null).length
      : 1

export function buildEstimateSeries(
  stages: TimingStage[],
  now: number,
  defaultStepMinutes: number,
): EstimateSeries | null {
  const done: { at: number; estimate: number; spans: Interval[]; label: string }[] = []
  let running = 0
  const counted = stages.filter((s) => s.status !== 'left_out')
  const totals: StageTotals[] = counted.map((stage) => {
    const total: StageTotals = {
      key: stage.key,
      title: stage.title,
      estimateMinutes: stageTotalEstimate(stage, defaultStepMinutes),
      actualMinutes: 0,
      finishedEstimateMinutes: 0,
      startedAt: stage.startedAt,
      finishedAt: stage.finishedAt,
    }
    const spans: Interval[] = []
    const add = (work: TimingStage | TimingStep, finishedAt: string, estimate: number) => {
      const at = Date.parse(finishedAt)
      const worked = workedIntervals(work, at)
      done.push({ at, estimate, spans: worked, label: work.key })
      spans.push(...worked)
      total.finishedEstimateMinutes += estimate
    }
    if (!stage.steps.length) {
      if (stage.finishedAt) add(stage, stage.finishedAt, total.estimateMinutes)
    } else {
      const credits = stepCredits(stage, defaultStepMinutes)
      stage.steps.forEach((s, i) => {
        if (s.status === 'done' && s.finishedAt) add(s, s.finishedAt, credits[i]!)
        else if (s.startedAt) running++
      })
    }
    total.actualMinutes = coveredMinutes(spans)
    return total
  })

  const markers: StageMarker[] = counted
    .flatMap((s) => [
      ...(s.startedAt
        ? [{ at: Date.parse(s.startedAt), kind: 'start' as const, stage: s.key, title: s.title }]
        : []),
      ...(s.finishedAt
        ? [{ at: Date.parse(s.finishedAt), kind: 'finish' as const, stage: s.key, title: s.title }]
        : []),
    ])
    .sort((a, b) => a.at - b.at)

  const times = [...done.map((d) => d.at), ...markers.map((m) => m.at)]
  if (!times.length) return null
  const start = Math.min(...times)
  const allFinished = counted.length > 0 && counted.every((s) => s.finishedAt)
  const end = Math.max(allFinished ? Math.max(...times) : now, start + 60_000)

  done.sort((a, b) => a.at - b.at)
  const points: TimePoint[] = [{ at: start, estimated: 0, actual: 0, finished: [] }]
  const spans: Interval[] = []
  for (const d of done) {
    const last = points.at(-1)!
    spans.push(...d.spans)
    const next = {
      at: d.at,
      estimated: last.estimated + d.estimate,
      actual: coveredMinutes(spans),
      finished: [d.label],
    }
    // Work finished at the same moment is one point.
    if (last.at === d.at && last.finished.length)
      points[points.length - 1] = { ...next, finished: [...last.finished, d.label] }
    else points.push(next)
  }
  const last = points.at(-1)!
  if (last.at < end) points.push({ ...last, at: end, finished: [] })

  return {
    points: points.map((p) => ({
      ...p,
      estimated: Math.round(p.estimated),
      actual: Math.round(p.actual),
    })),
    markers,
    stages: totals.map((t) => ({
      ...t,
      actualMinutes: Math.round(t.actualMinutes),
      finishedEstimateMinutes: Math.round(t.finishedEstimateMinutes),
    })),
    totalEstimate: totals.reduce((n, t) => n + t.estimateMinutes, 0),
    start,
    end,
    defaulted: counted.reduce((n, s) => n + defaultedIn(s), 0),
    running,
  }
}
