import { fail, fieldKit, type KitCtx } from '../kit'

/** Kit for `AppLink`, `ExternalLink` and `SvgLink`: `id` is the `ui` given to the link. */
export const linkKit = fieldKit({
  name: 'link',
  actions: {
    /** Follow the link. */
    click: (ctx: KitCtx, id: string) => ctx.node(id).click(),
  },
  checks: {
    isVisible: async (ctx: KitCtx, id: string) => {
      if (!(await ctx.node(id).isVisible())) fail('link', 'isVisible', id, 'is not visible')
    },
    /** The link's text is exactly `text`. */
    hasText: async (ctx: KitCtx, id: string, text: string) => {
      const actual = (await ctx.node(id).text()).trim()
      if (actual !== text) fail('link', 'hasText', id, `shows "${actual}", expected "${text}"`)
    },
  },
})
