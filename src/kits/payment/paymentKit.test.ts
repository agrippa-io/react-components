import { bindKit, fakePanel } from '../testing'
import { paymentKit } from './paymentKit'

const ids = { number: 'card', expiry: 'exp', cvc: 'cvc', name: 'holder' }

describe('paymentKit', () => {
  const setup = () => {
    const panel = fakePanel({ card: {}, exp: {}, cvc: {}, holder: {} })
    return { ...panel, kit: bindKit(paymentKit, panel.ctx) }
  }

  it('fills the card and blurs the last field', async () => {
    const { kit, state } = setup()
    await kit.actions.fillCard(ids, {
      number: '4242 4242 4242 4242',
      expiry: '12/30',
      cvc: '123',
      name: 'Ada',
    })
    expect(state.exp.value).toBe('12/30')
    expect(state.holder.value).toBe('Ada')
    expect(state.holder.keys).toEqual(['Tab'])
    await kit.checks.hasCardNumber('card', '4242424242424242')
    await kit.checks.cardIsValid(ids)
  })

  it('reports the field with an error', async () => {
    const { kit, state } = setup()
    state.exp.error = 'Card expired'
    await expect(kit.checks.cardIsValid(ids)).rejects.toThrow(
      'payment.cardIsValid("exp"): has the error "Card expired"',
    )
    await expect(kit.checks.hasCardNumber('card', '1')).rejects.toThrow('number is ""')
  })

  it('clears and skips absent optional fields', async () => {
    const { kit, state } = setup()
    await kit.actions.fillCard({ number: 'card', expiry: 'exp' }, { number: '1', expiry: '2' })
    expect(state.exp.keys).toEqual(['Tab'])
    await kit.actions.clearCard(ids)
    expect(state.card.value).toBe('')
  })

  it('checks only the fields it is given', async () => {
    const { kit } = setup()
    await kit.checks.cardIsValid({ number: 'card', expiry: 'exp' })
  })
})
