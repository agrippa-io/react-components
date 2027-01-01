import React from 'react'

import { StatusPill } from '../../../components/atoms/StatusPill'
import { STATUS_PILL } from '../../labels'
import type { StatusKey } from '../../types/common'

const TONES = Object.fromEntries(Object.entries(STATUS_PILL).map(([k, v]) => [k, v.tone]))

/** The report's status pill for a step, stage or epic status. */
export const TrackerStatusPill = ({ status }: { status: StatusKey }) => (
  <StatusPill status={status} tones={TONES} label={STATUS_PILL[status].label} />
)
