import { formatMinutes } from '../../format'
import type { EstimateSeries, StageMarker } from './series'

// Scales, labels and wording for the estimate-vs-actual chart. Pure.

/** Markers closer than this (px) share one label. */
const CLUSTER_PX = 12
/** Labels closer than this (px) go on alternate rows. */
const ROW_PX = 70

export interface MarkerGroup {
  x: number
  markers: StageMarker[]
  row: 0 | 1
}

const TICKS = [
  15, 30, 60, 120, 180, 240, 360, 480, 720, 1440, 2880, 4320, 7200, 10080, 14400, 20160, 43200,
]

/**
 * The y axis for `m` minutes: a round tick (15m, 30m, 1h … 30d) and a top
 * that is a whole number of ticks (at most four) at or above `m`.
 */
export function niceScale(m: number): { max: number; tick: number } {
  if (m <= 0) return { max: 60, tick: 15 }
  const tick = TICKS.find((s) => s * 4 >= m) ?? Math.ceil(m / 4 / 43200) * 43200
  return { max: Math.ceil(m / tick) * tick, tick }
}

/** Short time label for the x axis: a clock time within two days, else a date. */
export function timeLabel(at: number, span: number): string {
  const d = new Date(at)
  return span < 2 * 86_400_000
    ? d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

/** Markers close together on screen share one label; neighbouring labels alternate rows. */
export function groupMarkers(markers: StageMarker[], x: (at: number) => number): MarkerGroup[] {
  const groups: MarkerGroup[] = []
  for (const m of markers) {
    const mx = x(m.at)
    const last = groups.at(-1)
    if (last && mx - last.x < CLUSTER_PX) last.markers.push(m)
    else groups.push({ x: mx, markers: [m], row: 0 })
  }
  groups.forEach((g, i) => {
    if (i && g.x - groups[i - 1]!.x < ROW_PX && groups[i - 1]!.row === 0) g.row = 1
  })
  return groups
}

/** "▶ 02", "✓ 02", "▶✓ 02" (one stage), "✓ 3 stages", "▶ 2 · ✓ 3" (mixed). */
export function markerLabel(g: Pick<MarkerGroup, 'markers'>): string {
  const starts = g.markers.filter((m) => m.kind === 'start').length
  const finishes = g.markers.length - starts
  const stages = new Set(g.markers.map((m) => m.stage))
  const icon = `${starts ? '▶' : ''}${finishes ? '✓' : ''}`
  if (stages.size === 1) return `${icon} ${g.markers[0]!.stage}`
  if (!starts || !finishes) return `${icon} ${g.markers.length} stages`
  return `▶ ${starts} · ✓ ${finishes}`
}

/** "+33%" / "−10%" / "on estimate". */
export function overUnder(estimated: number, actual: number): string {
  if (!estimated) return actual ? 'no estimate' : 'on estimate'
  const pct = Math.round(((actual - estimated) / estimated) * 100)
  return pct === 0 ? 'on estimate' : pct > 0 ? `+${pct}%` : `−${-pct}%`
}

export function headline(series: EstimateSeries): string {
  const last = series.points.at(-1)!
  if (!last.estimated && !last.actual) return 'No work finished yet'
  return `Finished work took ${formatMinutes(last.actual)} against ${formatMinutes(last.estimated)} estimated (${overUnder(last.estimated, last.actual)})`
}
