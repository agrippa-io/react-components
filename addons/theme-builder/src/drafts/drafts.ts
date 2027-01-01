import type { Draft } from '../draft'

// Drafts kept in the browser (theme-builder-1 step 4.2): every draft in local storage under
// one key, each with its name (in the draft) and the time of its last change. Nothing here
// imports Storybook or React; the storage is passed in, so tests use a fake one.

export const STORAGE_KEY = 'agrippa.theme-builder.drafts'

/** The part of `Storage` the drafts use. */
export interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

export interface DraftRecord {
  draft: Draft
  /** Milliseconds since the epoch of the last change. */
  updatedAt: number
}

const isRecord = (v: unknown): v is DraftRecord => {
  const r = v as DraftRecord | null
  return (
    typeof r === 'object' &&
    r !== null &&
    typeof r.updatedAt === 'number' &&
    typeof r.draft === 'object' &&
    r.draft !== null &&
    typeof r.draft.id === 'string' &&
    typeof r.draft.name === 'string' &&
    typeof r.draft.base === 'string'
  )
}

export interface Drafts {
  /** Every saved draft, latest change first. */
  list: () => DraftRecord[]
  get: (id: string) => DraftRecord | undefined
  /** Keep a draft (new or existing) and stamp it with the time now. */
  save: (draft: Draft) => DraftRecord
  /** Copy a draft under a new unique id and the name "<name> copy". */
  duplicate: (id: string) => DraftRecord | undefined
  /** Change only the name; the id stays. A blank name is ignored. */
  rename: (id: string, name: string) => DraftRecord | undefined
  remove: (id: string) => void
}

/** A id not in `taken`: `id-copy`, then `id-copy-2`, `id-copy-3`, ... */
export const uniqueId = (id: string, taken: ReadonlySet<string>): string => {
  let next = `${id}-copy`
  for (let n = 2; taken.has(next); n++) next = `${id}-copy-${n}`
  return next
}

export const createDrafts = (storage: StorageLike, now: () => number = Date.now): Drafts => {
  const read = (): DraftRecord[] => {
    try {
      const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]')
      return Array.isArray(parsed) ? parsed.filter(isRecord) : []
    } catch {
      return []
    }
  }
  const write = (records: DraftRecord[]) => {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(records))
    } catch {
      // Storage full or blocked: the draft stays in memory for this session.
    }
  }
  const put = (draft: Draft): DraftRecord => {
    const record = { draft, updatedAt: now() }
    write([record, ...read().filter((r) => r.draft.id !== draft.id)])
    return record
  }
  const get = (id: string) => read().find((r) => r.draft.id === id)
  return {
    list: () => [...read()].sort((a, b) => b.updatedAt - a.updatedAt),
    get,
    save: put,
    duplicate: (id) => {
      const source = get(id)
      if (!source) return undefined
      const taken = new Set(read().map((r) => r.draft.id))
      return put({
        ...source.draft,
        id: uniqueId(id, taken),
        name: `${source.draft.name} copy`,
      })
    },
    rename: (id, name) => {
      const source = get(id)
      const trimmed = name.trim()
      return source && trimmed ? put({ ...source.draft, name: trimmed }) : source
    },
    remove: (id) => write(read().filter((r) => r.draft.id !== id)),
  }
}
