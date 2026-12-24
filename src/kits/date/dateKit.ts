import { commonChecks, fieldKit, hasValue, fail, type KitCtx } from '../kit'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** A date given as `YYYY-MM-DD`, the value format of `<input type="date">`. */
export const toIsoDate = (date: Date | string): string => {
  const iso = typeof date === 'string' ? date : date.toISOString().slice(0, 10)
  if (!ISO_DATE.test(iso)) throw new Error(`date: "${iso}" is not a YYYY-MM-DD date`)
  return iso
}

/** Kit for a date input (`type="date"`): dates are `YYYY-MM-DD` strings or `Date`s. */
export const dateKit = fieldKit({
  name: 'date',
  actions: {
    setDate: (ctx: KitCtx, id: string, date: Date | string) => ctx.node(id).fill(toIsoDate(date)),
    clear: (ctx: KitCtx, id: string) => ctx.node(id).fill(''),
  },
  checks: {
    ...commonChecks('date'),
    hasDate: async (ctx: KitCtx, id: string, date: Date | string) => {
      const expected = toIsoDate(date)
      const actual = await ctx.node(id).value()
      if (actual !== expected)
        fail('date', 'hasDate', id, `date is "${actual}", expected "${expected}"`)
    },
    hasValue: hasValue('date'),
    isEmpty: async (ctx: KitCtx, id: string) => {
      const actual = await ctx.node(id).value()
      if (actual !== '') fail('date', 'isEmpty', id, `date is "${actual}", expected empty`)
    },
  },
})
