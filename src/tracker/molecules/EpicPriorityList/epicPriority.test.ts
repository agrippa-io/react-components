import {
  deleteStage,
  dropOn,
  insertStage,
  moveToStage,
  placeOf,
  stageLayout,
  stageRange,
  stageRefusal,
  stepEpic,
} from './epicPriority'
import type { EpicPriorityItem } from '../../types/groupA'

type Spec = [key: string, stage: number, blockers?: string[]]

/** Entries from `[key, stage, blockers]`: ranks follow the list, dependents are derived. */
const build = (specs: Spec[]): EpicPriorityItem[] =>
  specs.map(([key, stage, blockers = []], i) => ({
    key,
    title: key.toUpperCase(),
    status: 'planned',
    rank: i + 1,
    stage,
    blockers,
    dependents: specs.filter((s) => (s[2] ?? []).includes(key)).map((s) => s[0]),
  }))

// a ← b ← c (c builds on b, b on a); x and y stand alone.
const entries = () =>
  build([
    ['a-1', 1],
    ['b-1', 2, ['a-1']],
    ['c-1', 3, ['b-1']],
    ['x-1', 1],
    ['y-1', 1],
  ])
const keys = (e: EpicPriorityItem[]) => e.map((x) => x.key)

describe('epic arrangement', () => {
  it('lists the plan in order, each with its stage, what it waits for and what waits for it', () => {
    const e = entries()
    expect(keys(e)).toEqual(['a-1', 'b-1', 'c-1', 'x-1', 'y-1'])
    expect(e.find((x) => x.key === 'b-1')).toMatchObject({
      rank: 2,
      stage: 2,
      blockers: ['a-1'],
      dependents: ['c-1'],
    })
    expect(stageLayout(e)).toEqual([['a-1', 'x-1', 'y-1'], ['b-1'], ['c-1']])
    expect(stageLayout(e, 5)).toEqual([['a-1', 'x-1', 'y-1'], ['b-1'], ['c-1'], [], []])
  })

  it('an epic may sit only after the stages of what it builds on and before those that build on it', () => {
    const e = entries()
    expect(stageRange(e, 'b-1')).toEqual({ lo: 2, hi: 2 })
    expect(stageRange(e, 'y-1')).toEqual({ lo: 1, hi: Infinity })
    expect(stageRange(e, 'nope')).toBeUndefined()
    expect(stageRefusal(e, 'c-1', 2)).toBe(
      "c-1 builds on b-1, so it can't be in a stage before or with it",
    )
    expect(stageRefusal(e, 'a-1', 2)).toBe('b-1 builds on a-1, so a-1 must be in an earlier stage')
    expect(stageRefusal(e, 'y-1', 3)).toBeNull()
    expect(stageRefusal(e, 'nope', 1)).toBeNull()
    const fan = build([
      ['a-1', 1],
      ['b-1', 2, ['a-1']],
      ['c-1', 2, ['a-1']],
    ])
    expect(stageRefusal(fan, 'a-1', 2)).toBe(
      'b-1, c-1 build on a-1, so a-1 must be in an earlier stage',
    )
    const two = build([
      ['a-1', 1],
      ['b-1', 1],
      ['c-1', 2, ['a-1', 'b-1']],
    ])
    expect(stageRefusal(two, 'c-1', 1)).toBe(
      "c-1 builds on a-1, b-1, so it can't be in a stage before or with them",
    )
  })

  it('moves an epic into another stage (last, or at an index)', () => {
    const e = entries()
    const layout = stageLayout(e)
    const later = moveToStage(layout, e, 'y-1', 3)!
    expect(later).toEqual([['a-1', 'x-1'], ['b-1'], ['c-1', 'y-1']])
    expect(moveToStage(layout, e, 'y-1', 2, 0)).toEqual([['a-1', 'x-1'], ['y-1', 'b-1'], ['c-1']])
    expect(moveToStage(layout, e, 'y-1', 1, 0)).toEqual([['y-1', 'a-1', 'x-1'], ['b-1'], ['c-1']])
    expect(moveToStage(layout, e, 'y-1', 1, 99)).toBeNull() // already last there: no change
    expect(moveToStage(layout, e, 'c-1', 2)).toBeNull()
    expect(moveToStage(layout, e, 'y-1', 0)).toBeNull()
    expect(moveToStage(layout, e, 'y-1', 4)).toBeNull()
    expect(moveToStage(layout, e, 'nope', 1)).toBeNull()
  })

  it("a drop takes the target's place in the target's stage", () => {
    const e = entries()
    const layout = stageLayout(e)
    expect(placeOf(layout, 'b-1')).toEqual({ stage: 2, index: 0 })
    expect(placeOf(layout, 'nope')).toBeUndefined()
    expect(dropOn(layout, e, 'x-1', 'c-1')).toEqual([['a-1', 'y-1'], ['b-1'], ['x-1', 'c-1']])
    expect(dropOn(layout, e, 'a-1', 'x-1')).toEqual([['x-1', 'a-1', 'y-1'], ['b-1'], ['c-1']])
    expect(dropOn(layout, e, 'a-1', 'c-1')).toBeNull()
    expect(dropOn(layout, e, 'x-1', 'missing')).toBeNull()
  })

  it('steps one place with the keyboard, across a stage edge where the graph allows', () => {
    const e = entries()
    const layout = stageLayout(e)
    expect(stepEpic(layout, e, 'x-1', -1)).toEqual({
      layout: [['x-1', 'a-1', 'y-1'], ['b-1'], ['c-1']],
    })
    expect(stepEpic(layout, e, 'y-1', 1)).toEqual({
      layout: [['a-1', 'x-1'], ['y-1', 'b-1'], ['c-1']],
    })
    expect(stepEpic([['a-1'], ['y-1', 'b-1'], ['c-1', 'x-1']], e, 'y-1', -1)).toEqual({
      layout: [['a-1', 'y-1'], ['b-1'], ['c-1', 'x-1']],
    })
    expect(stepEpic(layout, e, 'b-1', -1)).toEqual({
      refusal: "b-1 builds on a-1, so it can't be in a stage before or with it",
    })
    expect(stepEpic(layout, e, 'a-1', -1)).toEqual({ refusal: null })
    expect(stepEpic(layout, e, 'c-1', 1)).toEqual({ refusal: null })
    expect(stepEpic(layout, e, 'nope', 1)).toEqual({ refusal: null })
  })

  it('inserts a stage anywhere and deletes only an empty one', () => {
    const layout = [['a-1'], ['b-1']]
    expect(insertStage(layout, 1)).toEqual([[], ['a-1'], ['b-1']])
    expect(insertStage(layout, 2)).toEqual([['a-1'], [], ['b-1']])
    expect(insertStage(layout, 3)).toEqual([['a-1'], ['b-1'], []])
    expect(insertStage(layout, 9)).toEqual([['a-1'], ['b-1'], []])
    expect(deleteStage([['a-1'], [], ['b-1']], 2)).toEqual([['a-1'], ['b-1']])
    expect(deleteStage(layout, 1)).toBeNull()
    expect(deleteStage(layout, 0)).toBeNull()
    expect(deleteStage(layout, 3)).toBeNull()
  })
})
