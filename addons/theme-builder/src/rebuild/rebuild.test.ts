import { describe, expect, it } from 'vitest'
import {
  commit,
  createDraft,
  createHistory,
  resolveDraft,
  setValue,
  type Draft,
  type Mode,
  type Path,
} from '../draft'
import { createDesignTheme, getThemeDefinition } from '../../../../src/theme'
import { epicTracker } from '../../../../src/theme/epic-tracker'
import type { JsonValue } from '../../../../src/theme/definition'

// The rebuild test (theme-builder-1 5.2): a scripted session starts from `agrippa`
// and applies edits through the draft functions, one leaf at a time as the editors
// do, until the built theme equals `epic-tracker`. It proves the editors can
// express a real second theme.

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** Every leaf (scalar, or array of scalars) of a definition mode, as a path and value. */
const leaves = (node: unknown, prefix: Path = []): Array<{ path: Path; value: JsonValue }> =>
  isObject(node)
    ? Object.entries(node).flatMap(([k, v]) => leaves(v, [...prefix, k]))
    : [{ path: prefix, value: node as JsonValue }]

const KEYS = ['palette', 'shape', 'typography', 'components'] as const

const get = (node: unknown, path: Path): unknown =>
  path.reduce<unknown>((n, k) => (isObject(n) ? n[k] : undefined), node)

const build = (draft: Draft, mode: Mode) => {
  const def = resolveDraft(draft)
  return createDesignTheme(def, mode, {
    resolve: (id) => (id === def.id ? def : getThemeDefinition(id)),
  })
}

const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v))

const script = (): { draft: Draft; edits: number } => {
  let history = createHistory(
    createDraft({ id: 'epic-tracker-rebuilt', name: 'Epic Tracker', base: 'agrippa' }),
  )
  let edits = 0
  for (const mode of ['light', 'dark'] as Mode[])
    for (const { path, value } of leaves(epicTracker.modes[mode])) {
      history = commit(history, (d) => setValue(d, mode, path, value))
      edits++
    }
  // Phase two: epic-tracker leaves some values to MUI's derivation (a colour's light and
  // dark, a contrast text) where agrippa sets them. An editor cannot unset a base value,
  // so the designer sets what the built theme shows: each differing leaf of the palette,
  // typography and components, found by comparing the built themes.
  for (const mode of ['light', 'dark'] as Mode[]) {
    const target = plain(createDesignTheme(epicTracker, mode))
    for (const key of KEYS)
      for (const { path, value } of leaves(target[key], [key])) {
        const current = get(plain(build(history.present, mode)), path)
        if (JSON.stringify(current) === JSON.stringify(value)) continue
        history = commit(history, (d) => setValue(d, mode, ['mui', ...path], value))
        edits++
      }
  }
  return { draft: history.present, edits }
}

describe('rebuild: agrippa plus edits is epic-tracker', () => {
  const { draft, edits } = script()
  const rebuilt = resolveDraft(draft)
  const resolve = (id: string) => (id === rebuilt.id ? rebuilt : getThemeDefinition(id))

  it('takes a real number of edits', () => {
    expect(edits).toBeGreaterThan(100)
  })

  it('writes every epic-tracker value into the patch', () => {
    for (const mode of ['light', 'dark'] as Mode[])
      for (const { path, value } of leaves(epicTracker.modes[mode]))
        expect(get(draft.patch[mode], path)).toEqual(value)
  })

  describe.each(['light', 'dark'] as const)('%s', (mode) => {
    const built = createDesignTheme(rebuilt, mode, { resolve })
    const target = createDesignTheme(epicTracker, mode, { resolve })

    it('builds the same tokens', () => {
      expect(plain(built.tokens)).toEqual(plain(target.tokens))
    })

    it.each(['palette', 'shape', 'typography'] as const)('builds the same MUI %s', (key) => {
      expect(plain(built[key])).toEqual(plain(target[key]))
    })

    // A draft can override a value of its base but not remove one, so what agrippa
    // sets and epic-tracker leaves out (the link colour, the button and app bar
    // overrides) stays. Everything epic-tracker sets is equal, and everything else
    // is agrippa's own, unchanged.
    it('builds the same MUI components, apart from what agrippa sets and epic-tracker does not', () => {
      const agrippa = plain(createDesignTheme(getThemeDefinition('agrippa')!, mode).components)
      const b = plain(built.components)
      const t = plain(target.components)
      for (const { path, value } of leaves(t)) expect(get(b, path)).toEqual(value)
      const extra = leaves(b).filter(({ path }) => get(t, path) === undefined)
      expect(extra.length).toBeGreaterThan(0)
      for (const { path, value } of extra) expect(get(agrippa, path)).toEqual(value)
    })
  })
})
