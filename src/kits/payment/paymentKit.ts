import { commonChecks, fail, fieldKit, type KitCtx } from '../kit'

/** Element ids of the card form: `FieldCreditCardNumber`, `FieldCreditCardExpirationNumber` and the rest. */
export interface PaymentIds {
  number: string
  expiry: string
  cvc?: string
  name?: string
}

export interface Card {
  number: string
  expiry: string
  cvc?: string
  name?: string
}

/** Kit for a card payment form. Every action takes the ids of its fields, so it fits any layout. */
export const paymentKit = fieldKit({
  name: 'payment',
  actions: {
    /** Fill every card field the ids name, then blur the last one so validation runs. */
    fillCard: async (ctx: KitCtx, ids: PaymentIds, card: Card) => {
      await ctx.node(ids.number).fill(card.number)
      await ctx.node(ids.expiry).fill(card.expiry)
      if (ids.cvc && card.cvc !== undefined) await ctx.node(ids.cvc).fill(card.cvc)
      if (ids.name && card.name !== undefined) await ctx.node(ids.name).fill(card.name)
      await ctx.node(ids.name ?? ids.cvc ?? ids.expiry).press('Tab')
    },
    /** Clear every card field. */
    clearCard: async (ctx: KitCtx, ids: PaymentIds) => {
      for (const id of [ids.number, ids.expiry, ids.cvc, ids.name]) {
        if (id) await ctx.node(id).fill('')
      }
    },
  },
  checks: {
    ...commonChecks('payment'),
    /** The card number field shows `digits` (spaces ignored). */
    hasCardNumber: async (ctx: KitCtx, id: string, digits: string) => {
      const actual = (await ctx.node(id).value()).replace(/\s+/g, '')
      if (actual !== digits.replace(/\s+/g, '')) {
        fail('payment', 'hasCardNumber', id, `number is "${actual}", expected "${digits}"`)
      }
    },
    /** No card field in the form shows an error. */
    cardIsValid: async (ctx: KitCtx, ids: PaymentIds) => {
      for (const id of [ids.number, ids.expiry, ids.cvc, ids.name]) {
        if (!id) continue
        const error = await ctx.node(id).error()
        if (error !== null) fail('payment', 'cardIsValid', id, `has the error "${error}"`)
      }
    },
  },
})
