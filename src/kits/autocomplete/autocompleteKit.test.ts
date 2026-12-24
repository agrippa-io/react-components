import { bindKit, fakePanel } from '../testing'
import { autocompleteKit } from './autocompleteKit'

describe('autocompleteKit', () => {
  const setup = (options: string[] = ['Lima', 'Limón']) => {
    const panel = fakePanel({ city: { options } })
    return { ...panel, kit: bindKit(autocompleteKit, panel.ctx) }
  }

  it('types a query', async () => {
    const { kit, state } = setup()
    await kit.actions.type('city', 'Li')
    expect(state.city.value).toBe('Li')
    await kit.checks.hasValue('city', 'Li')
  })

  it('opens, picks by index, dismisses and clears with the keyboard', async () => {
    const { kit, state } = setup()
    await kit.actions.open('city')
    await kit.actions.pickIndex('city', 1)
    await kit.actions.dismiss('city')
    expect(state.city.keys).toEqual(['ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter', 'Escape'])
    await kit.actions.type('city', 'x')
    await kit.actions.clear('city')
    expect(state.city.value).toBe('')
  })

  it('types then picks the first suggestion', async () => {
    const { kit, state } = setup()
    state.city.keys.length = 0
    await kit.actions.typeAndPick('city', 'Li')
    expect(state.city.value).toBe('Li')
    expect(state.city.keys).toEqual(['ArrowDown', 'Enter'])
  })

  it('checks suggestions', async () => {
    const { kit } = setup()
    await kit.checks.hasSuggestions('city', ['Lima', 'Limón'])
    await kit.checks.offersSuggestion('city', 'Lima')
    await expect(kit.checks.hasSuggestions('city', ['Lima'])).rejects.toThrow('suggestions are')
    await expect(kit.checks.hasSuggestions('city', ['Lima', 'Cusco'])).rejects.toThrow(
      'suggestions are',
    )
    await expect(kit.checks.offersSuggestion('city', 'Cusco')).rejects.toThrow(
      '"Cusco" is not among',
    )
    await expect(kit.checks.hasNoSuggestions('city')).rejects.toThrow('suggestions are')
  })

  it('passes hasNoSuggestions on an empty list', async () => {
    await setup([]).kit.checks.hasNoSuggestions('city')
  })
})
