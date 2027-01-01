import React from 'react'

import { StatusPill } from '../../../components/atoms/StatusPill'
import type { StatusKey, ToneKey } from '../../types/common'

/** Each status's pill label and tone (the report's vocabulary). */
export const STATUS_PILL: Record<StatusKey, { label: string; tone: ToneKey }> = {
  done: { label: 'Done', tone: 'done' },
  in_progress: { label: 'In progress', tone: 'wip' },
  in_review: { label: 'In review', tone: 'review' },
  planned: { label: 'Planned', tone: 'plan' },
  left_out: { label: 'Left out', tone: 'out' },
  blocked: { label: 'Blocked', tone: 'blocked' },
}

const TONES = Object.fromEntries(Object.entries(STATUS_PILL).map(([k, v]) => [k, v.tone]))

/** The report's status pill for a step, stage or epic status. */
export const TrackerStatusPill = ({ status }: { status: StatusKey }) => (
  <StatusPill status={status} tones={TONES} label={STATUS_PILL[status].label} />
)
