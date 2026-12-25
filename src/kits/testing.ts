import type { AnyFieldKit, KitCtx, KitFn, KitNode } from './kit'

export interface FakeField {
  value: string
  enabled: boolean
  visible: boolean
  error: string | null
  options: string[]
  /** Keys pressed, in order. */
  keys: string[]
  /** How many elements match the id (rows of a table). */
  count: number
  /** Clicks received. */
  clicks: number
}

/** A page of in-memory fields: what a kit's self-tests run against (no browser). */
export function fakePanel(fields: Record<string, Partial<FakeField>>) {
  const state: Record<string, FakeField> = {}
  for (const [id, init] of Object.entries(fields)) {
    state[id] = {
      value: '',
      enabled: true,
      visible: true,
      error: null,
      options: [],
      keys: [],
      count: 1,
      clicks: 0,
      ...init,
    }
  }
  const field = (id: string) => {
    const found = state[id]
    if (!found) throw new Error(`no element "${id}"`)
    return found
  }
  const node = (id: string): KitNode => ({
    click: async () => {
      field(id).clicks += 1
    },
    fill: async (value) => {
      field(id).value = value
    },
    select: async (...values) => {
      field(id).value = values[0] ?? ''
    },
    check: async (checked = true) => {
      field(id).value = checked ? 'true' : 'false'
    },
    press: async (key) => {
      field(id).keys.push(key)
    },
    value: async () => field(id).value,
    text: async () => field(id).value,
    isVisible: async () => field(id).visible,
    isEnabled: async () => field(id).enabled,
    count: async () => field(id).count,
    error: async () => field(id).error,
    options: async () => field(id).options,
  })
  const ctx: KitCtx = { node }
  return { state, ctx }
}

type Bound<F extends Record<string, KitFn>> = {
  [K in keyof F]: F[K] extends (ctx: KitCtx, ...args: infer P) => unknown
    ? (...args: P) => Promise<void>
    : never
}

/** Bind a kit to a fake panel the way `useKit` does: every call is async, the context is dropped. */
export function bindKit<K extends AnyFieldKit>(kit: K, ctx: KitCtx) {
  const bind = (fns: Record<string, KitFn>) =>
    Object.fromEntries(
      Object.entries(fns).map(([name, fn]) => [
        name,
        async (...args: unknown[]) => {
          await fn(ctx, ...args)
        },
      ]),
    )
  return {
    actions: bind(kit.actions) as Bound<K['actions']>,
    checks: bind(kit.checks) as Bound<K['checks']>,
  }
}
