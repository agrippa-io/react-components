import { describe, expect, it, vi } from 'vitest'
import { createDraft, setValue } from '../draft'
import { createStore, DRAFT_ID, initialState, reduce, summarize } from './store'

const edit = (value: string) => ({
  type: 'edit' as const,
  edit: (d: any) => setValue(d, 'light', ['mui', 'palette', 'primary', 'main'], value),
})

describe('reduce', () => {
  it('starts with an empty light draft on the base', () => {
    const s = initialState('agrippa')
    expect(s.mode).toBe('light')
    expect(s.history.present).toMatchObject({ id: DRAFT_ID, base: 'agrippa' })
    expect(summarize(s)).toEqual({ changed: 0, canUndo: false, canRedo: false })
  })

  it('changes the base and the mode', () => {
    let s = initialState('a')
    s = reduce(s, { type: 'base', base: 'b' })
    s = reduce(s, { type: 'mode', mode: 'dark' })
    expect(s.history.present.base).toBe('b')
    expect(s.mode).toBe('dark')
  })

  it('counts changed values, undoes and redoes', () => {
    let s = reduce(initialState('a'), edit('#f00'))
    expect(summarize(s)).toEqual({ changed: 1, canUndo: true, canRedo: false })
    s = reduce(s, { type: 'undo' })
    expect(summarize(s)).toEqual({ changed: 0, canUndo: false, canRedo: true })
    s = reduce(s, { type: 'redo' })
    expect(summarize(s).changed).toBe(1)
  })

  it('resets the patch but keeps the base, and the reset can be undone', () => {
    let s = reduce(initialState('a'), { type: 'base', base: 'b' })
    s = reduce(s, edit('#f00'))
    s = reduce(s, { type: 'reset' })
    expect(s.history.present.base).toBe('b')
    expect(summarize(s).changed).toBe(0)
    expect(summarize(reduce(s, { type: 'undo' })).changed).toBe(1)
  })
})

describe('createStore', () => {
  it('publishes at start and on each draft change, not on a mode change', () => {
    const owner = { publish: vi.fn(), dispose: vi.fn() }
    const store = createStore('a', owner)
    expect(owner.publish).toHaveBeenCalledTimes(1)
    expect(owner.publish.mock.calls[0][0]).toMatchObject({ selectedId: DRAFT_ID })
    const listener = vi.fn()
    const off = store.subscribe(listener)
    store.dispatch({ type: 'mode', mode: 'dark' })
    expect(owner.publish).toHaveBeenCalledTimes(1)
    store.dispatch(edit('#f00'))
    expect(owner.publish).toHaveBeenCalledTimes(2)
    expect(listener).toHaveBeenCalledTimes(2)
    off()
    store.dispatch({ type: 'undo' })
    expect(listener).toHaveBeenCalledTimes(2)
    expect(store.get().history.present.patch.light).toEqual({})
  })

  it('ignores an action that changes nothing', () => {
    const owner = { publish: vi.fn(), dispose: vi.fn() }
    const store = createStore('a', owner)
    const listener = vi.fn()
    store.subscribe(listener)
    store.dispatch({ type: 'undo' })
    expect(listener).not.toHaveBeenCalled()
  })
})

describe('new draft', () => {
  it('replaces the draft and its history, and publishes it under its own id', () => {
    const owner = { publish: vi.fn(), dispose: vi.fn() }
    const store = createStore('agrippa', owner)
    store.dispatch({ type: 'mode', mode: 'dark' })
    store.dispatch({
      type: 'new',
      draft: createDraft({ id: 'ocean', name: 'Ocean', base: 'dev-portal' }),
    })
    expect(store.get().history.present.id).toBe('ocean')
    expect(store.get().history.past).toEqual([])
    expect(store.get().mode).toBe('light')
    expect(owner.publish).toHaveBeenLastCalledWith(expect.objectContaining({ selectedId: 'ocean' }))
  })
})

describe('createStore with drafts', () => {
  const owner = () => ({ publish: vi.fn(), dispose: vi.fn() })
  const memory = () => {
    const data = new Map<string, string>()
    return {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    }
  }

  it('keeps a changed draft and restores it in the next session', async () => {
    const { createDrafts } = await import('../drafts')
    const storage = memory()
    const drafts = createDrafts(storage)
    const store = createStore('a', owner(), drafts)
    store.dispatch(edit('#f00'))
    expect(drafts.list()).toHaveLength(1)
    const again = createStore('a', owner(), createDrafts(storage))
    expect(summarize(again.get()).changed).toBe(1)
  })

  it('loads a draft without saving it and publishes its id', async () => {
    const { createDrafts } = await import('../drafts')
    const { createDraft } = await import('../draft')
    const drafts = createDrafts(memory())
    const o = owner()
    const store = createStore('a', o, drafts)
    store.dispatch({ type: 'load', draft: createDraft({ id: 'x', name: 'X', base: 'b' }) })
    expect(drafts.list()).toEqual([])
    expect(o.publish).toHaveBeenLastCalledWith(expect.objectContaining({ selectedId: 'x' }))
    expect(store.get().history.past).toEqual([])
  })
})
