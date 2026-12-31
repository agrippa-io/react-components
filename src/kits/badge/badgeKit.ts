import { fail, fieldKit, type KitCtx } from '../kit'

/** Kit for `CountBadge`: `id` is the `ui` of the badge (default `count-badge`). */
export const badgeKit = fieldKit({
  name: 'badge',
  actions: {},
  checks: {
    isVisible: async (ctx: KitCtx, id: string) => {
      if (!(await ctx.node(id).isVisible())) fail('badge', 'isVisible', id, 'is not visible')
    },
    /** A zero count renders nothing, so an absent badge means none. */
    isAbsent: async (ctx: KitCtx, id: string) => {
      const found = await ctx.node(id).count()
      if (found !== 0) fail('badge', 'isAbsent', id, 'is on the page')
    },
    /** The badge shows `count` (or `max+` when capped, pass the text then). */
    hasCount: async (ctx: KitCtx, id: string, count: number | string) => {
      const actual = (await ctx.node(id).text()).trim()
      if (actual !== String(count)) {
        fail('badge', 'hasCount', id, `shows "${actual}", expected "${count}"`)
      }
    },
  },
})
