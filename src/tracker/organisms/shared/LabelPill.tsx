import React from 'react'

import { StatusPill } from '../../../components/atoms/StatusPill'
import type { ToneKey } from '../../types'
import { PILL_SX } from './SessionStatePill'

/** A state as a pill, labelled and toned from one of the label maps (`RUN_STATE_LABEL`, …). */
export function LabelPill<K extends string>({
  map,
  state,
}: {
  map: Record<K, { label: string; tone: ToneKey }>
  state: K
}) {
  const tones = Object.fromEntries(
    Object.entries<{ tone: ToneKey }>(map).map(([k, v]) => [k, v.tone]),
  )
  return <StatusPill status={state} tones={tones} label={map[state].label} sx={PILL_SX} />
}
