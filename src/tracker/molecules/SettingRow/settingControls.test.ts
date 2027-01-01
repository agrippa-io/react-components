import { describe, expect, it } from 'vitest'

import {
  categoryLabel,
  formatCeiling,
  formatDuration,
  formatSettingValue,
  parseSettingInput,
  personOnlyList,
  settingControl,
  settingInputText,
  settingOrigin,
  sourceLabel,
  togglePersonOnly,
  type SettingControl,
} from './settingControls'

const num: SettingControl = { kind: 'number', integer: true, min: 1, max: 8, nullable: false }
const usd: SettingControl = { kind: 'number', integer: false, nullable: true, unit: 'usd' }
const dur: SettingControl = { kind: 'duration', nullable: true }

describe('settingControl', () => {
  it('knows the registry keys and infers the rest from the default', () => {
    expect(settingControl({ key: 'mergeMethod', default: 'auto' }).kind).toBe('select')
    expect(settingControl({ key: 'x', default: true })).toEqual({ kind: 'switch' })
    expect(settingControl({ key: 'x', default: 2 })).toEqual({
      kind: 'number',
      integer: true,
      nullable: false,
    })
    expect(settingControl({ key: 'x', default: 2.5 })).toMatchObject({ integer: false })
    expect(settingControl({ key: 'x', default: 'a' })).toEqual({ kind: 'text' })
    expect(settingControl({ key: 'x', default: null })).toEqual({ kind: 'json' })
  })
})

describe('formatting', () => {
  it('writes a duration short', () => {
    expect(formatDuration(5400)).toBe('1h30m')
    expect(formatDuration(90)).toBe('1m30s')
    expect(formatDuration(0)).toBe('0s')
  })
  it('writes a value as people read it', () => {
    expect(formatSettingValue(num, undefined)).toBe('—')
    expect(formatSettingValue(num, null)).toBe('no limit')
    expect(formatSettingValue(dur, null)).toBe('never')
    expect(formatSettingValue(num, true)).toBe('on')
    expect(formatSettingValue(num, false)).toBe('off')
    expect(formatSettingValue(dur, 3600)).toBe('1h')
    expect(formatSettingValue(usd, 20)).toBe('$20')
    expect(formatSettingValue(num, 3)).toBe('3')
    expect(formatSettingValue({ kind: 'text' }, 'hi')).toBe('hi')
    expect(formatSettingValue({ kind: 'categories' }, ['release', 'odd'])).toBe('Release, odd')
    expect(formatSettingValue({ kind: 'categories' }, [])).toBe('none')
    expect(formatSettingValue({ kind: 'json' }, { a: 1 })).toBe('{"a":1}')
  })
  it('starts a field from the stored value', () => {
    expect(settingInputText(num, null)).toBe('')
    expect(settingInputText(num, undefined)).toBe('')
    expect(settingInputText(dur, 5400)).toBe('1h30m')
    expect(settingInputText({ kind: 'json' }, { a: 1 })).toBe('{"a":1}')
    expect(settingInputText({ kind: 'categories' }, ['a'])).toBe('["a"]')
    expect(settingInputText(num, 4)).toBe('4')
  })
  it('reads a ceiling', () => {
    expect(formatCeiling(num, { max: 8 })).toBe('at most 8')
    expect(formatCeiling({ kind: 'text' }, { allowed: ['merge', 'squash'] })).toBe(
      'only merge, squash',
    )
    expect(formatCeiling(num, { max: 2, allowed: [1, 2] })).toBe('at most 2, only 1, 2')
    expect(formatCeiling(num, {})).toBe('')
  })
})

describe('parseSettingInput', () => {
  it('reads numbers within their bounds', () => {
    expect(parseSettingInput(num, '4')).toEqual({ ok: true, value: 4 })
    expect(parseSettingInput(num, '')).toEqual({ ok: false, error: 'Enter a value' })
    expect(parseSettingInput(num, 'x')).toEqual({ ok: false, error: 'Enter a number' })
    expect(parseSettingInput(num, '1.5')).toEqual({ ok: false, error: 'Enter a whole number' })
    expect(parseSettingInput(num, '0')).toEqual({ ok: false, error: 'At least 1' })
    expect(parseSettingInput(num, '9')).toEqual({ ok: false, error: 'At most 8' })
    expect(parseSettingInput(usd, '')).toEqual({ ok: true, value: null })
    expect(parseSettingInput({ kind: 'number', integer: false, nullable: false }, '2.5')).toEqual({
      ok: true,
      value: 2.5,
    })
  })
  it('reads durations', () => {
    expect(parseSettingInput(dur, '')).toEqual({ ok: true, value: null })
    expect(parseSettingInput(dur, '90')).toEqual({ ok: true, value: 90 })
    expect(parseSettingInput(dur, '0')).toEqual({ ok: false, error: 'At least 1 second' })
    expect(parseSettingInput(dur, '1h30m')).toEqual({ ok: true, value: '1h30m' })
    expect(parseSettingInput(dur, 'soon')).toMatchObject({ ok: false })
    expect(parseSettingInput({ kind: 'duration', nullable: false }, '')).toEqual({
      ok: false,
      error: 'Enter a value',
    })
  })
  it('reads JSON and text', () => {
    expect(parseSettingInput({ kind: 'json' }, '{"a":1}')).toEqual({ ok: true, value: { a: 1 } })
    expect(parseSettingInput({ kind: 'json' }, '{')).toEqual({ ok: false, error: 'Enter JSON' })
    expect(parseSettingInput({ kind: 'text' }, ' hi ')).toEqual({ ok: true, value: 'hi' })
    expect(parseSettingInput({ kind: 'text' }, ' ')).toEqual({ ok: false, error: 'Enter a value' })
  })
})

describe('scope words', () => {
  it('says where a value comes from', () => {
    const view = { epicKey: 'e1', sliceKey: 's1' }
    expect(sourceLabel({ source: 'epic' }, view)).toBe('epic e1')
    expect(sourceLabel({ source: 'slice' }, view)).toBe('slice s1')
    expect(sourceLabel({ source: 'epic' }, { epicKey: null, sliceKey: null })).toBe('epic')
    expect(sourceLabel({ source: 'slice' }, { epicKey: null, sliceKey: null })).toBe('slice')
    expect(sourceLabel({ source: 'global' }, view)).toBe('global')
    expect(sourceLabel({ source: 'global', sourceLabel: 'organisation' }, view)).toBe(
      'organisation',
    )
  })
  it('tells set-here from inherited from default', () => {
    expect(settingOrigin({ source: 'default' }, { scope: 'epic' })).toBe('default')
    expect(settingOrigin({ source: 'epic' }, { scope: 'epic' })).toBe('here')
    expect(settingOrigin({ source: 'global' }, { scope: 'epic' })).toBe('inherited')
  })
})

describe('personOnly', () => {
  it('always lists the fixed categories', () => {
    expect(personOnlyList(['release'])).toEqual(['spending', 'release', 'production', 'human_gate'])
    expect(personOnlyList('nope')).toEqual(['spending', 'production', 'human_gate'])
  })
  it('ticks and unticks, but never a fixed one', () => {
    expect(togglePersonOnly([], 'release', true)).toContain('release')
    expect(togglePersonOnly(['release'], 'release', false)).not.toContain('release')
    expect(togglePersonOnly([], 'spending', false)).toContain('spending')
  })
  it('names a category, or falls back to the key', () => {
    expect(categoryLabel('data_loss')).toBe('Data loss')
    expect(categoryLabel('odd')).toBe('odd')
  })
})
