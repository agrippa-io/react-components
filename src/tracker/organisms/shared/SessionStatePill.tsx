import React from 'react'

import { StatusPill } from '../../../components/atoms/StatusPill'
import type { SessionStateKey } from '../../types/groupC'
import { SESSION_STATE_PILL } from '../../molecules/shared/sessionStates'

const TONES = Object.fromEntries(Object.entries(SESSION_STATE_PILL).map(([k, v]) => [k, v.tone]))

/** The tracker's pill is a borderless inline-block; `TonePill` adds a border and is 2px taller. */
export const PILL_SX = { display: 'inline-block', border: 0 } as const

/** A session state as the tracker's pill. */
export const SessionStatePill = ({ state }: { state: SessionStateKey }) => (
  <StatusPill status={state} tones={TONES} label={SESSION_STATE_PILL[state].label} sx={PILL_SX} />
)
