import { commonChecks, fieldKit, hasValue, fail, type KitCtx } from '../kit'

/**
 * Kit for `FieldAutocomplete`. `id` is the element id of the input; the
 * suggestions are the options the page lists for it (`options(id)`), and
 * `FieldAutocomplete` debounces typing, so a check on options retries is the
 * driver's job (Playwright waits for the node).
 */
export const autocompleteKit = fieldKit({
  name: 'autocomplete',
  actions: {
    /** Type `query` into the input, which opens the suggestions. */
    type: (ctx: KitCtx, id: string, query: string) => ctx.node(id).fill(query),
    /** Open the suggestion list from the keyboard. */
    open: (ctx: KitCtx, id: string) => ctx.node(id).press('ArrowDown'),
    /** Pick the suggestion at `index` (0 based) with the keyboard. */
    pickIndex: async (ctx: KitCtx, id: string, index: number) => {
      for (let i = 0; i <= index; i++) await ctx.node(id).press('ArrowDown')
      await ctx.node(id).press('Enter')
    },
    /** Type `query`, then pick the first suggestion. */
    typeAndPick: async (ctx: KitCtx, id: string, query: string) => {
      await ctx.node(id).fill(query)
      await ctx.node(id).press('ArrowDown')
      await ctx.node(id).press('Enter')
    },
    /** Close the list and keep what was typed. */
    dismiss: (ctx: KitCtx, id: string) => ctx.node(id).press('Escape'),
    /** Empty the input. */
    clear: (ctx: KitCtx, id: string) => ctx.node(id).fill(''),
  },
  checks: {
    ...commonChecks('autocomplete'),
    hasValue: hasValue('autocomplete'),
    /** The suggestion list offers exactly these labels, in order. */
    hasSuggestions: async (ctx: KitCtx, id: string, expected: string[]) => {
      const actual = await ctx.node(id).options()
      if (actual.length !== expected.length || actual.some((label, i) => label !== expected[i])) {
        fail(
          'autocomplete',
          'hasSuggestions',
          id,
          `suggestions are [${actual.join(', ')}], expected [${expected.join(', ')}]`,
        )
      }
    },
    /** The suggestion list offers at least `label`. */
    offersSuggestion: async (ctx: KitCtx, id: string, label: string) => {
      const actual = await ctx.node(id).options()
      if (!actual.includes(label))
        fail(
          'autocomplete',
          'offersSuggestion',
          id,
          `"${label}" is not among [${actual.join(', ')}]`,
        )
    },
    hasNoSuggestions: async (ctx: KitCtx, id: string) => {
      const actual = await ctx.node(id).options()
      if (actual.length > 0)
        fail('autocomplete', 'hasNoSuggestions', id, `suggestions are [${actual.join(', ')}]`)
    },
  },
})
