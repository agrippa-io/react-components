import type { StatusKey } from '../../types'

/** Active work first. */
export const EPIC_ORDER: StatusKey[] = [
  'in_progress',
  'in_review',
  'blocked',
  'planned',
  'done',
  'left_out',
]

const LABEL: Record<StatusKey, string> = {
  in_progress: 'in progress',
  in_review: 'in review',
  blocked: 'blocked',
  planned: 'planned',
  done: 'done',
  left_out: 'left out',
}

/** "9 epics · 6 in progress · 3 done" */
export function summariseEpics(epics: { status: StatusKey }[]): string {
  const counts = EPIC_ORDER.map(
    (s) => [s, epics.filter((e) => e.status === s).length] as const,
  ).filter(([, n]) => n > 0)
  return [
    `${epics.length} ${epics.length === 1 ? 'epic' : 'epics'}`,
    ...counts.map(([s, n]) => `${n} ${LABEL[s]}`),
  ].join(' · ')
}
