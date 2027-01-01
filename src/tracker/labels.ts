import type { ProposalCategoryKey, ProposalPriorityKey, StatusKey, ToneKey } from './types'

/** Each status's pill label and tone (design-system-tracker-1 D4: pure product knowledge, no API type). */
export const STATUS_PILL: Record<StatusKey, { label: string; tone: ToneKey }> = {
  done: { label: 'Done', tone: 'done' },
  in_progress: { label: 'In progress', tone: 'wip' },
  in_review: { label: 'In review', tone: 'review' },
  planned: { label: 'Planned', tone: 'plan' },
  left_out: { label: 'Left out', tone: 'out' },
  blocked: { label: 'Blocked', tone: 'blocked' },
}

/** A recommendation priority's label and tone. */
export const PRIORITY_PILL: Record<ProposalPriorityKey, { label: string; tone: ToneKey }> = {
  high: { label: 'High', tone: 'out' },
  medium: { label: 'Medium', tone: 'wip' },
  low: { label: 'Low', tone: 'plan' },
}

/** A recommendation category's heading. */
export const CATEGORY_LABEL: Record<ProposalCategoryKey, string> = {
  operations: 'Operational excellence',
  testing: 'Testing',
  documentation: 'Documentation',
}

/** Score tone for a 0-100 score: green from 80, amber from 50, red below. */
export const scoreTone = (score: number): 'done' | 'wip' | 'out' =>
  score >= 80 ? 'done' : score >= 50 ? 'wip' : 'out'
