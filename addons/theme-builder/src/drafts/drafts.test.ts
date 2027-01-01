import { describe, expect, it } from 'vitest'
import { createDraft } from '../draft'
import { createDrafts, STORAGE_KEY, uniqueId } from './drafts'
import type { StorageLike } from './drafts'

const fakeStorage = (initial?: string): StorageLike & { data: Map<string, string> } => {
  const data = new Map<string, string>()
  if (initial !== undefined) data.set(STORAGE_KEY, initial)
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  }
}

const mk = (id: string, name = id) => createDraft({ id, name, base: 'agrippa' })

describe('drafts', () => {
  it('saves with the time of the change and lists the latest first', () => {
    let t = 1
    const d = createDrafts(fakeStorage(), () => t++)
    d.save(mk('a'))
    d.save(mk('b'))
    d.save(mk('a', 'A again'))
    expect(d.list().map((r) => [r.draft.id, r.updatedAt])).toEqual([
      ['a', 3],
      ['b', 2],
    ])
    expect(d.get('a')?.draft.name).toBe('A again')
    expect(d.get('zzz')).toBeUndefined()
  })

  it('survives a new instance on the same storage', () => {
    const storage = fakeStorage()
    createDrafts(storage).save(mk('a'))
    expect(createDrafts(storage).list()).toHaveLength(1)
  })

  it('duplicates under a unique id', () => {
    const d = createDrafts(fakeStorage())
    d.save(mk('a', 'Mine'))
    expect(d.duplicate('a')?.draft).toMatchObject({ id: 'a-copy', name: 'Mine copy' })
    expect(d.duplicate('a')?.draft.id).toBe('a-copy-2')
    expect(d.duplicate('nope')).toBeUndefined()
  })

  it('renames the name and keeps the id; a blank name changes nothing', () => {
    const d = createDrafts(fakeStorage())
    d.save(mk('a'))
    expect(d.rename('a', '  New  ')?.draft).toMatchObject({ id: 'a', name: 'New' })
    expect(d.rename('a', '   ')?.draft.name).toBe('New')
    expect(d.rename('nope', 'x')).toBeUndefined()
  })

  it('removes a draft', () => {
    const d = createDrafts(fakeStorage())
    d.save(mk('a'))
    d.remove('a')
    expect(d.list()).toEqual([])
  })

  it('ignores corrupt storage and malformed records', () => {
    expect(createDrafts(fakeStorage('{nope')).list()).toEqual([])
    expect(createDrafts(fakeStorage('{"a":1}')).list()).toEqual([])
    expect(createDrafts(fakeStorage('[1,null,{"updatedAt":1,"draft":{"id":"a"}}]')).list()).toEqual(
      [],
    )
  })

  it('does not throw when storage refuses a write', () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('full')
      },
    }
    expect(() => createDrafts(storage).save(mk('a'))).not.toThrow()
  })

  it('builds unique ids', () => {
    expect(uniqueId('x', new Set(['x-copy', 'x-copy-2']))).toBe('x-copy-3')
  })
})
