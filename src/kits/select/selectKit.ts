import { commonChecks, fieldKit, hasValue, fail, type KitCtx } from '../kit'

/** Kit for a select (native `<select>`): `id` is the element id of the field. */
export const selectKit = fieldKit({
  name: 'select',
  actions: {
    /** Pick one or more options by value (or label). */
    choose: (ctx: KitCtx, id: string, ...values: string[]) => ctx.node(id).select(...values),
  },
  checks: {
    ...commonChecks('select'),
    hasValue: hasValue('select'),
    /** The field offers exactly these option labels, in order. */
    hasOptions: async (ctx: KitCtx, id: string, expected: string[]) => {
      const actual = await ctx.node(id).options()
      if (actual.length !== expected.length || actual.some((label, i) => label !== expected[i])) {
        fail(
          'select',
          'hasOptions',
          id,
          `options are [${actual.join(', ')}], expected [${expected.join(', ')}]`,
        )
      }
    },
    /** The field offers at least these option labels. */
    offersOptions: async (ctx: KitCtx, id: string, expected: string[]) => {
      const actual = await ctx.node(id).options()
      const missing = expected.filter((label) => !actual.includes(label))
      if (missing.length > 0)
        fail('select', 'offersOptions', id, `missing options [${missing.join(', ')}]`)
    },
  },
})
