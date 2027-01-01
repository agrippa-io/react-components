import { formatMinutes } from '../../format'
import type { WorkGraphMetricsModel } from '../../types'

/** The four headline figures as the stage page words them. */
export function metricFigures(
  m: WorkGraphMetricsModel,
): { label: string; value: string; warn?: boolean }[] {
  return [
    { label: 'Progress', value: `${m.percent}%` },
    {
      label: 'Estimate',
      value: m.estimateMinutes === null ? '—' : formatMinutes(m.estimateMinutes),
    },
    { label: 'Left', value: m.remainingMinutes === null ? '—' : formatMinutes(m.remainingMinutes) },
    {
      label: 'Elapsed',
      value: m.elapsedMinutes === null ? 'Not started' : formatMinutes(m.elapsedMinutes),
      warn: m.over,
    },
  ]
}

/** The three done-of-total rows; a count the service doesn't send is left out. */
export function metricTallies(
  m: WorkGraphMetricsModel,
): { label: string; done: number; total: number; failing: number }[] {
  return [
    m.criteria && {
      label: 'Criteria',
      done: m.criteria.done,
      total: m.criteria.total,
      failing: m.criteria.failing ?? 0,
    },
    m.changes && {
      label: 'Changes',
      done: m.changes.done,
      total: m.changes.total,
      failing: m.changes.failing ?? 0,
    },
    m.tests && {
      label: 'Tests',
      done: m.tests.passing,
      total: m.tests.total,
      failing: m.tests.failing,
    },
  ].filter((x) => !!x)
}
