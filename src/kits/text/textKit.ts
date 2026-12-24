import { commonChecks, fieldKit, hasValue, fail, type KitCtx } from '../kit'

/** Kit for `FieldText`: a single-line text input. `id` is the element id of the field. */
export const textKit = fieldKit({
  name: 'text',
  actions: {
    /** Replace the content with `value`. */
    fill: (ctx: KitCtx, id: string, value: string) => ctx.node(id).fill(value),
    /** Empty the field. */
    clear: (ctx: KitCtx, id: string) => ctx.node(id).fill(''),
    /** Leave the field, which is what shows its validation error. */
    blur: (ctx: KitCtx, id: string) => ctx.node(id).press('Tab'),
    /** Fill the field, then leave it. */
    fillAndBlur: async (ctx: KitCtx, id: string, value: string) => {
      await ctx.node(id).fill(value)
      await ctx.node(id).press('Tab')
    },
  },
  checks: {
    ...commonChecks('text'),
    hasValue: hasValue('text'),
    isEmpty: async (ctx: KitCtx, id: string) => {
      const actual = await ctx.node(id).value()
      if (actual !== '') fail('text', 'isEmpty', id, `value is "${actual}", expected empty`)
    },
  },
})
