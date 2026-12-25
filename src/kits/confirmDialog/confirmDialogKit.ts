import { fail, fieldKit, type KitCtx } from '../kit'

/**
 * Kit for a confirm dialog. `id` is the dialog root; its parts are
 * `<id>.title`, `<id>.message`, `<id>.confirm` and `<id>.cancel`.
 */
export const confirmDialogKit = fieldKit({
  name: 'confirmDialog',
  actions: {
    confirm: (ctx: KitCtx, id: string) => ctx.node(`${id}.confirm`).click(),
    cancel: (ctx: KitCtx, id: string) => ctx.node(`${id}.cancel`).click(),
    /** Dismiss with Escape. */
    dismiss: (ctx: KitCtx, id: string) => ctx.node(id).press('Escape'),
  },
  checks: {
    isOpen: async (ctx: KitCtx, id: string) => {
      if (!(await ctx.node(id).isVisible())) fail('confirmDialog', 'isOpen', id, 'is not open')
    },
    isClosed: async (ctx: KitCtx, id: string) => {
      if (await ctx.node(id).isVisible()) fail('confirmDialog', 'isClosed', id, 'is still open')
    },
    hasTitle: async (ctx: KitCtx, id: string, expected: string) => {
      const actual = (await ctx.node(`${id}.title`).text()).trim()
      if (actual !== expected)
        fail('confirmDialog', 'hasTitle', id, `title is "${actual}", expected "${expected}"`)
    },
    hasMessage: async (ctx: KitCtx, id: string, expected: string) => {
      const actual = (await ctx.node(`${id}.message`).text()).trim()
      if (actual !== expected) {
        fail('confirmDialog', 'hasMessage', id, `message is "${actual}", expected "${expected}"`)
      }
    },
    confirmIsEnabled: async (ctx: KitCtx, id: string) => {
      if (!(await ctx.node(`${id}.confirm`).isEnabled())) {
        fail('confirmDialog', 'confirmIsEnabled', id, 'confirm is disabled')
      }
    },
  },
})
