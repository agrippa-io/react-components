import { describe, expect, it } from 'vitest'
import {
  canRedo,
  canUndo,
  commit,
  createDraft,
  createHistory,
  diffFromBase,
  getValue,
  isLinked,
  redo,
  resetValue,
  resolveDraft,
  setLinked,
  setValue,
  undo,
} from './draft'
import { parseThemeDefinition } from '../../../../src/theme/definition'

const P = ['mui', 'palette', 'primary', 'main']
const base = () => createDraft({ id: 'mine', name: 'Mine', base: 'agrippa' })

describe('draft', () => {
  it('sets a value without touching the input and resolves to a valid definition', () => {
    const d = base()
    const next = setValue(d, 'light', P, '#f00')
    expect(d.patch.light).toEqual({})
    expect(getValue(next, 'light', P)).toBe('#f00')
    expect(getValue(next, 'dark', P)).toBeUndefined()
    const def = resolveDraft(next)
    expect(def.extends).toBe('agrippa')
    expect(parseThemeDefinition(def)).toEqual(def)
  })

  it('writes into arrays and creates arrays for numeric keys', () => {
    let d = setValue(base(), 'light', ['tokens', 'chart', 1], '#0f0')
    expect(getValue(d, 'light', ['tokens', 'chart'])).toEqual([undefined, '#0f0'])
    d = setValue(d, 'light', ['tokens', 'chart', 0], '#00f')
    expect(getValue(d, 'light', ['tokens', 'chart', 0])).toBe('#00f')
    d = resetValue(d, 'light', ['tokens', 'chart', 1])
    expect(getValue(d, 'light', ['tokens', 'chart'])).toEqual(['#00f'])
  })

  it('resetting a leaf inside an array element keeps the element and the array', () => {
    let d = setValue(base(), 'light', ['mui', 'list'], [{ a: 1, b: 2 }])
    d = resetValue(d, 'light', ['mui', 'list', 0, 'a'])
    expect(getValue(d, 'light', ['mui', 'list'])).toEqual([{ b: 2 }])
  })

  it('replaces a scalar in the way of a path and an empty path sets the whole mode', () => {
    let d = setValue(base(), 'light', ['mui', 'palette'], 'x')
    d = setValue(d, 'light', P, '#f00')
    expect(getValue(d, 'light', P)).toBe('#f00')
    d = setValue(d, 'dark', [], { mui: {} })
    expect(d.patch.dark).toEqual({ mui: {} })
  })

  it('resets a value and prunes empty parents', () => {
    let d = setValue(base(), 'light', P, '#f00')
    d = setValue(d, 'light', ['mui', 'shape', 'borderRadius'], 4)
    d = resetValue(d, 'light', P)
    expect(d.patch.light).toEqual({ mui: { shape: { borderRadius: 4 } } })
    d = resetValue(d, 'light', ['mui', 'shape', 'borderRadius'])
    expect(d.patch.light).toEqual({})
  })

  it('resetting what is not there changes nothing', () => {
    const d = setValue(base(), 'light', P, '#f00')
    expect(resetValue(d, 'light', ['mui', 'nope', 'x'])).toEqual(d)
    expect(resetValue(d, 'dark', P)).toEqual(d)
    expect(resetValue(d, 'light', ['mui', 'palette', 'primary', 'main', 'deeper'])).toEqual(d)
  })

  it('getValue stops at a scalar', () => {
    expect(getValue(setValue(base(), 'light', P, 'x'), 'light', [...P, 'y'])).toBeUndefined()
  })

  it('links a path: writes and resets land in both modes', () => {
    let d = setLinked(base(), ['mui', 'shape'], true)
    expect(isLinked(d, ['mui', 'shape', 'borderRadius'])).toBe(true)
    expect(isLinked(d, P)).toBe(false)
    expect(isLinked(d, ['mui'])).toBe(false)
    d = setValue(d, 'light', ['mui', 'shape', 'borderRadius'], 8)
    expect(getValue(d, 'dark', ['mui', 'shape', 'borderRadius'])).toBe(8)
    d = resetValue(d, 'dark', ['mui', 'shape', 'borderRadius'])
    expect(diffFromBase(d)).toEqual([])
  })

  it('linking copies the value across, unlinking keeps both', () => {
    let d = setValue(base(), 'dark', ['mui', 'spacing'], 10)
    d = setLinked(d, ['mui', 'spacing'], true, 'dark')
    expect(getValue(d, 'light', ['mui', 'spacing'])).toBe(10)
    d = setLinked(d, ['mui', 'spacing'], false)
    expect(d.linked).toEqual([])
    d = setValue(d, 'light', ['mui', 'spacing'], 12)
    expect(getValue(d, 'dark', ['mui', 'spacing'])).toBe(10)
    expect(setLinked(base(), ['mui', 'spacing'], true).patch).toEqual({ light: {}, dark: {} })
  })

  it('linking from light copies to dark', () => {
    const d = setLinked(setValue(base(), 'light', ['mui', 'spacing'], 6), ['mui', 'spacing'], true)
    expect(getValue(d, 'dark', ['mui', 'spacing'])).toBe(6)
  })

  it('diffFromBase lists each changed leaf per mode', () => {
    expect(diffFromBase(base())).toEqual([])
    let d = setValue(base(), 'light', P, '#f00')
    d = setValue(d, 'dark', ['tokens', 'status', 'success', 'main'], '#0f0')
    d = setValue(d, 'dark', ['mui', 'components'], {})
    expect(diffFromBase(d)).toEqual([
      { mode: 'light', path: P, value: '#f00' },
      { mode: 'dark', path: ['tokens', 'status', 'success', 'main'], value: '#0f0' },
      { mode: 'dark', path: ['mui', 'components'], value: {} },
    ])
  })

  it('undo and redo walk the history; a new edit drops the redo branch', () => {
    let h = createHistory(base())
    expect(canUndo(h)).toBe(false)
    expect(undo(h)).toBe(h)
    expect(redo(h)).toBe(h)
    h = commit(h, (d) => setValue(d, 'light', P, '#f00'))
    h = commit(h, (d) => setValue(d, 'light', P, '#0f0'))
    expect(commit(h, (d) => d)).toBe(h)
    h = undo(h)
    expect(getValue(h.present, 'light', P)).toBe('#f00')
    expect(canRedo(h)).toBe(true)
    h = redo(h)
    expect(getValue(h.present, 'light', P)).toBe('#0f0')
    h = undo(undo(h))
    expect(h.present.patch.light).toEqual({})
    h = commit(h, (d) => setValue(d, 'dark', P, '#00f'))
    expect(canRedo(h)).toBe(false)
  })

  it('caps the history', () => {
    let h = createHistory(base())
    for (let i = 0; i < 5; i++) h = commit(h, (d) => setValue(d, 'light', P, `#00${i}`), 3)
    expect(h.past).toHaveLength(3)
  })
})
