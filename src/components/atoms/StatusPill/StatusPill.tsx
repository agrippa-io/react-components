import React from 'react'

import { TonePill, type TonePillProps } from '../TonePill'

export interface StatusPillProps extends Omit<TonePillProps, 'tone' | 'label'> {
  /** The state, any string: the pill shows it and carries it as `data-status`. */
  status: string
  /** The tone of each known state; an unknown state renders `muted`. */
  tones?: Record<string, string>
  /** Wording; the humanised status ("Past due") when omitted. */
  label?: React.ReactNode
  /** The vocabulary the state belongs to (subscription, invoice, …); carried as `data-domain`. */
  domain?: string
}

/** "past_due" → "Past due" */
export const humanizeStatus = (status: string): string => {
  const words = status.replace(/[_-]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/**
 * A state as a pill. The state vocabularies (which tone, which label) are
 * product knowledge and arrive as `tones` and `label`; an unknown state still
 * renders, muted, with its raw label.
 */
export const StatusPill = ({ status, tones, label, domain, ...rest }: StatusPillProps) => (
  <TonePill
    tone={tones?.[status] ?? 'muted'}
    label={label ?? humanizeStatus(status)}
    {...rest}
    {...({ 'data-status': status, 'data-domain': domain } as object)}
  />
)
