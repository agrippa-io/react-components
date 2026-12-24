import { commonChecks, fieldKit, fail, type KitCtx } from '../kit'

const CHECKED = new Set(['true', 'on', 'checked', '1'])

/** Kit for a checkbox or switch: `id` is the element id of the input. */
export const checkboxKit = fieldKit({
  name: 'checkbox',
  actions: {
    check: (ctx: KitCtx, id: string) => ctx.node(id).check(true),
    uncheck: (ctx: KitCtx, id: string) => ctx.node(id).check(false),
    /** Set the box to `checked` whatever it was. */
    set: (ctx: KitCtx, id: string, checked: boolean) => ctx.node(id).check(checked),
  },
  checks: {
    ...commonChecks('checkbox'),
    isChecked: async (ctx: KitCtx, id: string) => {
      const value = await ctx.node(id).value()
      if (!CHECKED.has(value)) fail('checkbox', 'isChecked', id, 'is not checked')
    },
    isUnchecked: async (ctx: KitCtx, id: string) => {
      const value = await ctx.node(id).value()
      if (CHECKED.has(value)) fail('checkbox', 'isUnchecked', id, 'is checked')
    },
  },
})
