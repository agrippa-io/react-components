import { commonChecks, fail, fieldKit, type KitCtx } from '../kit'

/** The address fields, as element ids. Optional ones are skipped when absent. */
export interface AddressIds {
  street: string
  city: string
  postalCode: string
  country: string
  region?: string
  line2?: string
}

export interface Address {
  street: string
  city: string
  postalCode: string
  country: string
  region?: string
  line2?: string
}

const FIELDS = ['street', 'line2', 'city', 'region', 'postalCode'] as const

/** Kit for an address block: text fields plus a country select. */
export const addressKit = fieldKit({
  name: 'address',
  actions: {
    /** Fill the whole address; the country is chosen first so region and postal rules apply. */
    fillAddress: async (ctx: KitCtx, ids: AddressIds, address: Address) => {
      await ctx.node(ids.country).select(address.country)
      for (const key of FIELDS) {
        const id = ids[key]
        const value = address[key]
        if (id && value !== undefined) await ctx.node(id).fill(value)
      }
      await ctx.node(ids.postalCode).press('Tab')
    },
    /** Pick only the country (re-renders region and postal fields in some forms). */
    chooseCountry: (ctx: KitCtx, ids: AddressIds, country: string) =>
      ctx.node(ids.country).select(country),
  },
  checks: {
    ...commonChecks('address'),
    /** Every field the expected address names holds that value. */
    hasAddress: async (ctx: KitCtx, ids: AddressIds, expected: Partial<Address>) => {
      for (const key of [...FIELDS, 'country'] as const) {
        const id = ids[key]
        const want = expected[key]
        if (!id || want === undefined) continue
        const actual = await ctx.node(id).value()
        if (actual !== want)
          fail('address', 'hasAddress', id, `${key} is "${actual}", expected "${want}"`)
      }
    },
    /** No address field shows an error. */
    isComplete: async (ctx: KitCtx, ids: AddressIds) => {
      for (const key of [...FIELDS, 'country'] as const) {
        const id = ids[key]
        if (!id) continue
        const error = await ctx.node(id).error()
        if (error !== null) fail('address', 'isComplete', id, `${key} has the error "${error}"`)
      }
    },
  },
})
