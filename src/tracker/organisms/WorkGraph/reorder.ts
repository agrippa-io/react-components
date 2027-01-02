import type { WorkGraphPriorityItem } from '../../types'

// Arranging the graph's nodes in stages: a node sits in a later stage than every node it builds on,
// and an earlier one than every node that builds on it. Pure.

/** The stages, each the keys of its epics in order. */

/**
 * The stages `key` may sit in (1-based, inclusive): after the latest stage of
 * an epic it builds on, before the earliest stage of an epic that builds on
 * it. `undefined` when the key isn't an entry.
 */
export function stageRange(
  entries: readonly WorkGraphPriorityItem[],
  key: string,
): { lo: number; hi: number } | undefined {
  const entry = entries.find((e) => e.key === key)
  if (!entry) return undefined
  const stageOf = new Map(entries.map((e) => [e.key, e.stage]))
  const after = entry.blockers.map((k) => stageOf.get(k)!)
  const before = entry.dependents.map((k) => stageOf.get(k)!)
  return { lo: 1 + Math.max(0, ...after), hi: before.length ? Math.min(...before) - 1 : Infinity }
}

/** Why `key` can't sit in `stage`, in words, or `null` when it can. */
export function stageRefusal(
  entries: readonly WorkGraphPriorityItem[],
  key: string,
  stage: number,
): string | null {
  const range = stageRange(entries, key)
  if (!range) return null
  const entry = entries.find((e) => e.key === key)!
  if (stage < range.lo)
    return `${key} builds on ${entry.blockers.join(', ')}, so it can't be in a stage before or with ${entry.blockers.length === 1 ? 'it' : 'them'}`
  if (stage > range.hi)
    return `${entry.dependents.join(', ')} build${entry.dependents.length === 1 ? 's' : ''} on ${key}, so ${key} must be in an earlier stage`
  return null
}

/**
 * The layout with `key` moved into `stage` (1-based) at `index` (in that
 * stage, counted without `key`; default: last), or `null` when the epic graph
 * refuses it or nothing changes.
 */
export function moveToStage(
  layout: string[][],
  entries: readonly WorkGraphPriorityItem[],
  key: string,
  stage: number,
  index?: number,
): string[][] | null {
  if (
    stage < 1 ||
    stage > layout.length ||
    stageRefusal(entries, key, stage) !== null ||
    !entries.some((e) => e.key === key)
  )
    return null
  const next = layout.map((keys) => keys.filter((k) => k !== key))
  const target = next[stage - 1]!
  target.splice(index === undefined ? target.length : Math.min(index, target.length), 0, key)
  return JSON.stringify(next) === JSON.stringify(layout) ? null : next
}

/** Where `key` is: its stage (1-based) and index in it, or `undefined`. */
export function placeOf(
  layout: string[][],
  key: string,
): { stage: number; index: number } | undefined {
  const s = layout.findIndex((keys) => keys.includes(key))
  return s === -1 ? undefined : { stage: s + 1, index: layout[s]!.indexOf(key) }
}

/**
 * Dropping `key` on `target` takes the target's place in the target's stage,
 * or `null` when not allowed.
 */
export function dropOn(
  layout: string[][],
  entries: readonly WorkGraphPriorityItem[],
  key: string,
  target: string,
): string[][] | null {
  const at = placeOf(layout, target)
  return at ? moveToStage(layout, entries, key, at.stage, at.index) : null
}

/** A new empty stage before stage `at` (1-based; `layout.length + 1` appends). */
export function insertStage(layout: string[][], at: number): string[][] {
  const next = layout.map((keys) => [...keys])
  next.splice(Math.max(0, Math.min(at - 1, next.length)), 0, [])
  return next
}

/** The layout without stage `at` (1-based), or `null` when it has epics in it (only an empty stage can go). */
export function deleteStage(layout: string[][], at: number): string[][] | null {
  if (at < 1 || at > layout.length || layout[at - 1]!.length) return null
  return layout.filter((_, i) => i !== at - 1).map((keys) => [...keys])
}
