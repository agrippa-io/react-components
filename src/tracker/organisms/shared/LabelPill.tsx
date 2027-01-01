import React from 'react'

import { StatusPill } from '../../../components/atoms/StatusPill'
import type { ToneKey } from '../../types'

/**
 * The tracker's pill is a borderless inline-block; `TonePill` adds a 1px border and is
 * inline-flex, which is 2px taller. Every tracker pill passes this so a page does not move.
 */
export const PILL_SX = { display: 'inline-block', border: 0 } as const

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
