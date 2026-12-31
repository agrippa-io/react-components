import { fail, fieldKit, type KitCtx } from '../kit'

/** Kit for `TonePill` and `StatusPill`: `id` is the `ui` of the pill (default `tone-pill`). */
export const pillKit = fieldKit({
  name: 'pill',
  actions: {},
  checks: {
    isVisible: async (ctx: KitCtx, id: string) => {
      if (!(await ctx.node(id).isVisible())) fail('pill', 'isVisible', id, 'is not visible')
    },
    /** The pill shows exactly `label`. */
    hasLabel: async (ctx: KitCtx, id: string, label: string) => {
      const actual = (await ctx.node(id).text()).trim()
      if (actual !== label) fail('pill', 'hasLabel', id, `shows "${actual}", expected "${label}"`)
    },
  },
})
