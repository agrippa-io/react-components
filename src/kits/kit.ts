/**
 * The part of `@agrippa-io/ui-test` these kits rely on, as structural types.
 *
 * A kit built here is a plain `{ name, uses, actions, checks }` object, so it
 * is accepted as is by `useKit(kit, panel)` from `@agrippa-io/ui-test` and
 * react-components needs no install-time dependency on the test library. Every
 * method below exists on its `Node`.
 */
export interface KitNode {
  click(): Promise<void>
  fill(value: string): Promise<void>
  select(...values: string[]): Promise<void>
  check(checked?: boolean): Promise<void>
  press(key: string): Promise<void>
  value(): Promise<string>
  text(): Promise<string>
  isVisible(): Promise<boolean>
  isEnabled(): Promise<boolean>
  count(): Promise<number>
  error(): Promise<string | null>
  options(): Promise<string[]>
}

/** What an action or check receives first (the `KitContext` of ui-test). */
export interface KitCtx {
  node(id: string): KitNode
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type KitFn = (ctx: KitCtx, ...args: any[]) => unknown
export type KitFns = Record<string, KitFn>

export interface FieldKit<A extends KitFns, C extends KitFns> {
  readonly name: string
  readonly uses: readonly never[]
  readonly actions: A
  readonly checks: C
}

/** Declare a field kit. Same shape and rules as ui-test's `defineKit`. */
export function fieldKit<A extends KitFns, C extends KitFns>(definition: {
  name: string
  actions: A
  checks: C
}): FieldKit<A, C> {
  for (const key of Object.keys(definition.actions)) {
    if (key in definition.checks) {
      throw new Error(`fieldKit(${definition.name}): "${key}" is both an action and a check`)
    }
  }
  return Object.freeze({ ...definition, uses: [] })
}

/** Throw a readable failure for a check. */
export function fail(kit: string, check: string, id: string, detail: string): never {
  throw new Error(`${kit}.${check}("${id}"): ${detail}`)
}

/** Checks shared by every field: visibility, enabled state and the validation error. */
export const commonChecks = (kit: string) => ({
  isVisible: async (ctx: KitCtx, id: string) => {
    if (!(await ctx.node(id).isVisible())) fail(kit, 'isVisible', id, 'is not visible')
  },
  isEnabled: async (ctx: KitCtx, id: string) => {
    if (!(await ctx.node(id).isEnabled())) fail(kit, 'isEnabled', id, 'is disabled')
  },
  isDisabled: async (ctx: KitCtx, id: string) => {
    if (await ctx.node(id).isEnabled()) fail(kit, 'isDisabled', id, 'is enabled')
  },
  hasNoError: async (ctx: KitCtx, id: string) => {
    const error = await ctx.node(id).error()
    if (error !== null) fail(kit, 'hasNoError', id, `has the error "${error}"`)
  },
  /** Passes when the field shows an error; with `message`, that exact text. */
  hasError: async (ctx: KitCtx, id: string, message?: string) => {
    const error = await ctx.node(id).error()
    if (error === null) fail(kit, 'hasError', id, 'shows no error')
    if (message !== undefined && error !== message) {
      fail(kit, 'hasError', id, `shows "${error}", expected "${message}"`)
    }
  },
})

/** A check that the field's value equals `expected`. */
export const hasValue = (kit: string) => async (ctx: KitCtx, id: string, expected: string) => {
  const actual = await ctx.node(id).value()
  if (actual !== expected) fail(kit, 'hasValue', id, `value is "${actual}", expected "${expected}"`)
}

export type AnyFieldKit = FieldKit<KitFns, KitFns>
