import { bindKit, fakePanel } from '../testing'
import { textKit } from './textKit'

describe('textKit', () => {
  const setup = (fields = { name: {} }) => {
    const panel = fakePanel(fields)
    return { ...panel, kit: bindKit(textKit, panel.ctx) }
  }

  it('fills and checks the value', async () => {
    const { kit, state } = setup()
    await kit.actions.fill('name', 'Ada')
    expect(state.name.value).toBe('Ada')
    await kit.checks.hasValue('name', 'Ada')
    await expect(kit.checks.isEmpty('name')).rejects.toThrow('expected empty')
  })

  it('clears the field', async () => {
    const { kit, state } = setup({ name: { value: 'Ada' } })
    await kit.actions.clear('name')
    expect(state.name.value).toBe('')
    await kit.checks.isEmpty('name')
  })

  it('blurs with Tab, alone or after filling', async () => {
    const { kit, state } = setup()
    await kit.actions.blur('name')
    await kit.actions.fillAndBlur('name', 'x')
    expect(state.name.keys).toEqual(['Tab', 'Tab'])
    expect(state.name.value).toBe('x')
  })

  it('checks the validation error', async () => {
    const { kit } = setup({ name: { error: 'Required' } })
    await kit.checks.hasError('name', 'Required')
    await expect(kit.checks.hasNoError('name')).rejects.toThrow('Required')
  })
})
