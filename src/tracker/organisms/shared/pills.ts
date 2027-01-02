import type { ToneKey } from '../../types/common'
import { PILL_SX } from './SessionStatePill'

type LabelMap<K extends string> = Record<K, { label: string; tone: ToneKey }>

/** The `StatusPill` props for a state in one of the label maps: its tones, its label and the tracker's pill shape. */
export function pillProps<K extends string>(map: LabelMap<K>, state: K) {
  return {
    status: state,
    tones: Object.fromEntries(
      Object.entries(map).map(([k, v]) => [k, (v as { tone: ToneKey }).tone]),
    ),
    label: map[state].label,
    sx: PILL_SX,
  }
}
