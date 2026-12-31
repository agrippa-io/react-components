import type {
  JsonValue,
  ThemeDefinition,
  ThemeModeDefinition,
} from '../../../../src/theme/definition'

// The draft (theme-builder-1 D3): a base theme id plus a patch per mode. It is
// plain JSON, so it can be sent over the channel, stored and diffed. Nothing
// here imports Storybook or React; every function returns a new draft.

export type Mode = 'light' | 'dark'

/** A place in a mode's patch: `['mui', 'palette', 'primary', 'main']`. */
export type Path = ReadonlyArray<string | number>

export interface Draft {
  id: string
  name: string
  /** Id of the registered theme the draft builds on. */
  base: string
  /** Only what differs from the base, in the shape of a mode of a definition. */
  patch: { light: ThemeModeDefinition; dark: ThemeModeDefinition }
  /** Paths (dot-joined) edited in both modes at once: a write to one lands in both. */
  linked: string[]
}

export interface Change {
  mode: Mode
  path: Path
  value: JsonValue
}

const MODES: Mode[] = ['light', 'dark']

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** The key a path has in `linked`. */
export const pathKey = (path: Path): string => path.join('.')

/** A path is linked when it, or a parent of it, is in `linked`. */
export const isLinked = (draft: Draft, path: Path): boolean =>
  draft.linked.some((key) => {
    const linked = key.split('.')
    return linked.length <= path.length && linked.every((seg, i) => seg === String(path[i]))
  })

export const createDraft = (init: { id: string; name: string; base: string }): Draft => ({
  ...init,
  patch: { light: {}, dark: {} },
  linked: [],
})

/** Link or unlink a path. Linking copies this mode's value, if it has one, to the other. */
export const setLinked = (
  draft: Draft,
  path: Path,
  linked: boolean,
  from: Mode = 'light',
): Draft => {
  const key = pathKey(path)
  const rest = draft.linked.filter((k) => k !== key)
  if (!linked) return { ...draft, linked: rest }
  const next = { ...draft, linked: [...rest, key] }
  const value = getValue(draft, from, path)
  return value === undefined
    ? next
    : writeMode(next, from === 'light' ? 'dark' : 'light', path, value)
}

const setIn = (node: unknown, path: Path, value: JsonValue): unknown => {
  if (path.length === 0) return value
  const [head, ...tail] = path
  const copy: Record<string, unknown> | unknown[] = Array.isArray(node)
    ? [...node]
    : isObject(node)
      ? { ...node }
      : typeof head === 'number'
        ? []
        : {}
  ;(copy as Record<string | number, unknown>)[head] = setIn(
    (copy as Record<string | number, unknown>)[head],
    tail,
    value,
  )
  return copy
}

const removeIn = (node: unknown, path: Path): unknown => {
  if (!isObject(node) && !Array.isArray(node)) return node
  const [head, ...tail] = path
  const record = node as Record<string | number, unknown>
  if (!(head in record)) return node
  const next = tail.length === 0 ? undefined : removeIn(record[head], tail)
  if (next !== undefined && !isEmpty(next))
    return Array.isArray(node)
      ? Object.assign([...node], { [head]: next })
      : { ...record, [head]: next }
  if (Array.isArray(node)) return node.filter((_, i) => i !== head)
  const others = { ...record }
  delete others[head]
  return others
}

const isEmpty = (v: unknown): boolean =>
  Array.isArray(v) ? v.length === 0 : isObject(v) && Object.keys(v).length === 0

/** The patched value at a path in one mode, or undefined. */
export const getValue = (draft: Draft, mode: Mode, path: Path): JsonValue | undefined => {
  let node: unknown = draft.patch[mode]
  for (const seg of path) {
    if (node === null || typeof node !== 'object') return undefined
    node = (node as Record<string | number, unknown>)[seg]
  }
  return node as JsonValue | undefined
}

const writeMode = (draft: Draft, mode: Mode, path: Path, value: JsonValue | undefined): Draft => ({
  ...draft,
  patch: {
    ...draft.patch,
    [mode]: (value === undefined
      ? removeIn(draft.patch[mode], path)
      : setIn(draft.patch[mode], path, value)) as ThemeModeDefinition,
  },
})

const write = (draft: Draft, mode: Mode, path: Path, value: JsonValue | undefined): Draft => {
  const modes = isLinked(draft, path) ? MODES : [mode]
  return modes.reduce((d, m) => writeMode(d, m, path, value), draft)
}

/** Set one value in a mode's patch (both modes when the path is linked). */
export const setValue = (draft: Draft, mode: Mode, path: Path, value: JsonValue): Draft =>
  write(draft, mode, path, value)

/** Drop one value from the patch, so the base shows through again. */
export const resetValue = (draft: Draft, mode: Mode, path: Path): Draft =>
  write(draft, mode, path, undefined)

/** The draft as a theme definition: the base is `extends`, the patch is the modes. */
export const resolveDraft = (draft: Draft): ThemeDefinition => ({
  id: draft.id,
  name: draft.name,
  extends: draft.base,
  modes: { light: draft.patch.light, dark: draft.patch.dark },
})

const leaves = (
  node: unknown,
  prefix: Array<string | number>,
  out: Array<{ path: Path; value: JsonValue }>,
): void => {
  if (isObject(node) && Object.keys(node).length > 0) {
    for (const [k, v] of Object.entries(node)) leaves(v, [...prefix, k], out)
  } else {
    out.push({ path: prefix, value: node as JsonValue })
  }
}

/** Every value the draft changes from its base, as paths: what "changed values" counts. */
export const diffFromBase = (draft: Draft): Change[] =>
  MODES.flatMap((mode) => {
    const out: Array<{ path: Path; value: JsonValue }> = []
    leaves(draft.patch[mode], [], out)
    return out.filter((l) => l.path.length > 0).map((l) => ({ mode, ...l }))
  })

// --- undo and redo -------------------------------------------------------

export interface History {
  past: Draft[]
  present: Draft
  future: Draft[]
}

export const createHistory = (present: Draft): History => ({ past: [], present, future: [] })

/** Apply an edit as one undo step. An edit that changes nothing adds no step. */
export const commit = (history: History, edit: (draft: Draft) => Draft, limit = 100): History => {
  const next = edit(history.present)
  if (JSON.stringify(next) === JSON.stringify(history.present)) return history
  return { past: [...history.past, history.present].slice(-limit), present: next, future: [] }
}

export const canUndo = (h: History): boolean => h.past.length > 0
export const canRedo = (h: History): boolean => h.future.length > 0

export const undo = (h: History): History =>
  canUndo(h)
    ? {
        past: h.past.slice(0, -1),
        present: h.past[h.past.length - 1],
        future: [h.present, ...h.future],
      }
    : h

export const redo = (h: History): History =>
  canRedo(h) ? { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1) } : h
