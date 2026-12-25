import { bindKit, fakePanel } from '../testing'
import { addressKit } from './addressKit'

const ids = { street: 's', city: 'c', postalCode: 'p', country: 'k', region: 'r' }
const address = {
  street: '1 Main',
  city: 'Lima',
  postalCode: '15001',
  country: 'Peru',
  region: 'LIM',
}

describe('addressKit', () => {
  const setup = () => {
    const panel = fakePanel({ s: {}, c: {}, p: {}, k: {}, r: {} })
    return { ...panel, kit: bindKit(addressKit, panel.ctx) }
  }

  it('fills and verifies an address', async () => {
    const { kit, state } = setup()
    await kit.actions.fillAddress(ids, address)
    expect(state.k.value).toBe('Peru')
    expect(state.p.keys).toEqual(['Tab'])
    await kit.checks.hasAddress(ids, address)
    await kit.checks.isComplete(ids)
  })

  it('names the differing field and the one with an error', async () => {
    const { kit, state } = setup()
    await kit.actions.fillAddress(ids, address)
    await expect(kit.checks.hasAddress(ids, { city: 'Cusco' })).rejects.toThrow(
      'city is "Lima", expected "Cusco"',
    )
    state.p.error = 'Invalid postal code'
    await expect(kit.checks.isComplete(ids)).rejects.toThrow('postalCode has the error')
  })

  it('chooses just the country', async () => {
    const { kit, state } = setup()
    await kit.actions.chooseCountry(ids, 'Chile')
    expect(state.k.value).toBe('Chile')
  })
})
