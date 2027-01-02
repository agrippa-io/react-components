import type { FollowUpItem, SliceItemNode, SliceRowItem } from '../../types'

/** The follow-up notes filed under the stage that owns their step. */
export interface PlacedFollowUps {
  bySlice: Record<string, FollowUpItem[]>
  /** Notes on the epic itself, or on no known step. */
  epic: FollowUpItem[]
  /** How many done notes there are (they are only counted). */
  done: number
}

const ORDER: FollowUpItem['status'][] = ['open', 'carried']

/** Files each open or carried note under its step's stage (open first, then carried). Pure. */
export function placeFollowUps(slices: SliceRowItem[], followUps: FollowUpItem[]): PlacedFollowUps {
  const owner = new Map<string, string>()
  const walk = (slice: string, items: SliceItemNode[]) =>
    items.forEach((i) => {
      owner.set(i.key, slice)
      walk(slice, i.children)
    })
  slices.forEach((s) => walk(s.key, s.items))
  const placed: PlacedFollowUps = { bySlice: {}, epic: [], done: 0 }
  const ordered = [...followUps].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status))
  for (const f of ordered) {
    if (f.status === 'done') {
      placed.done++
      continue
    }
    const slice = f.itemKey ? owner.get(f.itemKey) : undefined
    if (slice) (placed.bySlice[slice] ??= []).push(f)
    else placed.epic.push(f)
  }
  return placed
}
