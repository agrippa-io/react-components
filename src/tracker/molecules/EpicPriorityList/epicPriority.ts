import type { EpicPriorityItem, EpicPriorityLayout } from '../../types/groupA'

/**
 * Arranging the open epics by hand: in stages (the `epicStages` setting) and
 * in order within a stage (`epicPriority`). The runner claims queued step
 * sessions by stage, then by that order. Stages are a preference over the epic
 * graph, never against it: an epic sits in a later stage than every epic it
 * builds on, and an epic that builds on it sits in a later stage than it.
 * Within a stage, epics can take any order (none builds on another there).
 * People can insert a stage anywhere and delete an empty one. Pure.
 */

/** The entries as stages (in rank order within each), `count` stages at least: empty stages kept. */
export function stageLayout(entries: readonly EpicPriorityItem[], count = 0): EpicPriorityLayout {
  const n = Math.max(count, 0, ...entries.map((e) => e.stage))
  const layout: EpicPriorityLayout = Array.from({ length: n }, () => [])
  for (const e of entries) layout[e.stage - 1]!.push(e.key)
  return layout
}

/**
 * The stages `key` may sit in (1-based, inclusive): after the latest stage of
 * an epic it builds on, before the earliest stage of an epic that builds on
 * it. `undefined` when the key isn't an entry.
 */
export function stageRange(
  entries: readonly EpicPriorityItem[],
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
  entries: readonly EpicPriorityItem[],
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
  layout: EpicPriorityLayout,
  entries: readonly EpicPriorityItem[],
  key: string,
  stage: number,
  index?: number,
): EpicPriorityLayout | null {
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
  layout: EpicPriorityLayout,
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
  layout: EpicPriorityLayout,
  entries: readonly EpicPriorityItem[],
  key: string,
  target: string,
): EpicPriorityLayout | null {
  const at = placeOf(layout, target)
  return at ? moveToStage(layout, entries, key, at.stage, at.index) : null
}

/**
 * One place up (`-1`) or down (`1`) for the keyboard: within its stage, or
 * across the edge into the end of the stage before / start of the stage after.
 * Returns the new layout, or the refusal in words.
 */
export function stepEpic(
  layout: EpicPriorityLayout,
  entries: readonly EpicPriorityItem[],
  key: string,
  dir: -1 | 1,
): { layout: EpicPriorityLayout } | { refusal: string | null } {
  const at = placeOf(layout, key)
  if (!at) return { refusal: null }
  const size = layout[at.stage - 1]!.length
  const inside = at.index + dir >= 0 && at.index + dir < size
  const stage = inside ? at.stage : at.stage + dir
  if (stage < 1 || stage > layout.length) return { refusal: null }
  const index = inside ? at.index + dir : dir < 0 ? layout[stage - 1]!.length : 0
  const next = moveToStage(layout, entries, key, stage, index)
  return next ? { layout: next } : { refusal: stageRefusal(entries, key, stage) }
}

/** A new empty stage before stage `at` (1-based; `layout.length + 1` appends). */
export function insertStage(layout: EpicPriorityLayout, at: number): EpicPriorityLayout {
  const next = layout.map((keys) => [...keys])
  next.splice(Math.max(0, Math.min(at - 1, next.length)), 0, [])
  return next
}

/** The layout without stage `at` (1-based), or `null` when it has epics in it (only an empty stage can go). */
export function deleteStage(layout: EpicPriorityLayout, at: number): EpicPriorityLayout | null {
  if (at < 1 || at > layout.length || layout[at - 1]!.length) return null
  return layout.filter((_, i) => i !== at - 1).map((keys) => [...keys])
}
