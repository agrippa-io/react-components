import { describe, expect, it } from 'vitest'

import { buildInputRequest, buildInputRequestScope } from '../fixtures'
import {
  answerBody,
  describeOpenCount,
  describeReadyCount,
  describeWaitingOnYou,
  draftAnswer,
  formatCountdown,
  groupByEpic,
  groupByScope,
  initialDraft,
  toggle,
} from './inputLogic'

describe('input logic', () => {
  it('formats the count-down', () => {
    expect(formatCountdown(0)).toBe('expired')
    expect(formatCountdown(12_000)).toBe('12s')
    expect(formatCountdown(249_000)).toBe('4m 09s')
    expect(formatCountdown(3_900_000)).toBe('1h 05m')
  })

  it('starts the draft from the default where it fits the kind', () => {
    const options = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]
    expect(
      initialDraft({ kind: 'multi_choice', options, defaultValue: ['b', 'x'] }).selected,
    ).toEqual(['b'])
    expect(initialDraft({ kind: 'text', options: [], defaultValue: 'hi' }).text).toBe('hi')
    expect(initialDraft({ kind: 'form', options, defaultValue: { a: '1' } }).fields).toEqual({
      a: '1',
      b: '',
    })
    expect(initialDraft({ kind: 'confirm', options: [], defaultValue: true }).text).toBe('')
  })

  it('makes the answer a kind sends with Send', () => {
    const d = { selected: ['a'], text: '  ', fields: { a: 'x', b: ' ' }, note: '' }
    expect(draftAnswer('multi_choice', d)).toEqual(['a'])
    expect(draftAnswer('text', d)).toBeNull()
    expect(draftAnswer('text', { ...d, text: 'yes' })).toBe('yes')
    expect(draftAnswer('form', d)).toEqual({ a: 'x' })
    expect(draftAnswer('confirm', d)).toBeNull()
  })

  it('builds the body with a trimmed note and always-allow', () => {
    expect(answerBody(true, '  ')).toEqual({ answer: true })
    expect(answerBody(true, ' ok ', true)).toEqual({ answer: true, note: 'ok', alwaysAllow: true })
  })

  it('toggles in option order', () => {
    expect(toggle(['a'], 'c', ['a', 'b', 'c'])).toEqual(['a', 'c'])
    expect(toggle(['a', 'c'], 'a', ['a', 'b', 'c'])).toEqual(['c'])
  })

  it('groups by scope: epic, then stages, then steps, naturally', () => {
    const at = (sliceKey: string | null, itemKey: string | null, i: number) =>
      buildInputRequest({ scope: buildInputRequestScope({ sliceKey, itemKey }, 1) }, i)
    const groups = groupByScope([
      at('01', '1.10', 1),
      at('01', '1.2', 2),
      at('02', null, 3),
      at(null, null, 4),
      at('01', null, 5),
    ])
    expect(groups.map((g) => [g.sliceKey, g.itemKey])).toEqual([
      [null, null],
      ['01', null],
      ['02', null],
      ['01', '1.2'],
      ['01', '1.10'],
    ])
  })

  it('groups by epic in the order given and counts blocking open requests', () => {
    const at = (epicKey: string, blocking: boolean, i: number) =>
      buildInputRequest({ blocking, scope: buildInputRequestScope({ epicKey }, 1) }, i)
    const epics = groupByEpic([at('b', true, 1), at('a', false, 2), at('b', true, 3)])
    expect(epics.map((e) => [e.epicKey, e.requests.length, e.blocking])).toEqual([
      ['b', 2, 2],
      ['a', 1, 0],
    ])
  })

  it('describes counts', () => {
    expect(describeOpenCount(1)).toBe('1 open input request')
    expect(describeOpenCount(3, 1)).toBe('3 open input requests, 1 blocking')
    expect(describeReadyCount(0)).toBeNull()
    expect(describeReadyCount(2)).toBe('2 user actions ready')
    expect(describeWaitingOnYou(0, 0)).toBe('No user action is ready')
    expect(describeWaitingOnYou(1, 1)).toBe('1 user action ready in 1 epic')
    expect(describeWaitingOnYou(3, 2)).toBe('3 user actions ready across 2 epics')
  })
})
