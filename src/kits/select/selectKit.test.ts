import { bindKit, fakePanel } from '../testing'
import { selectKit } from './selectKit'

describe('selectKit', () => {
  const setup = () => {
    const panel = fakePanel({ country: { options: ['Chile', 'Peru', 'Spain'] } })
    return { ...panel, kit: bindKit(selectKit, panel.ctx) }
  }

  it('chooses an option', async () => {
    const { kit, state } = setup()
    await kit.actions.choose('country', 'Peru')
    expect(state.country.value).toBe('Peru')
    await kit.checks.hasValue('country', 'Peru')
  })

  it('checks the options exactly or as a subset', async () => {
    const { kit } = setup()
    await kit.checks.hasOptions('country', ['Chile', 'Peru', 'Spain'])
    await kit.checks.offersOptions('country', ['Spain'])
    await expect(kit.checks.hasOptions('country', ['Chile', 'Peru'])).rejects.toThrow('options are')
    await expect(kit.checks.hasOptions('country', ['Peru', 'Chile', 'Spain'])).rejects.toThrow(
      'options are',
    )
    await expect(kit.checks.offersOptions('country', ['Peru', 'France'])).rejects.toThrow(
      'missing options [France]',
    )
  })
})
