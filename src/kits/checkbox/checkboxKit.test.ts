import { bindKit, fakePanel } from '../testing'
import { checkboxKit } from './checkboxKit'

describe('checkboxKit', () => {
  const setup = (value = '') => {
    const panel = fakePanel({ terms: { value } })
    return { ...panel, kit: bindKit(checkboxKit, panel.ctx) }
  }

  it('checks and unchecks', async () => {
    const { kit } = setup()
    await kit.actions.check('terms')
    await kit.checks.isChecked('terms')
    await expect(kit.checks.isUnchecked('terms')).rejects.toThrow('is checked')
    await kit.actions.uncheck('terms')
    await kit.checks.isUnchecked('terms')
    await expect(kit.checks.isChecked('terms')).rejects.toThrow('is not checked')
  })

  it('sets the box to a state', async () => {
    const { kit } = setup('on')
    await kit.checks.isChecked('terms')
    await kit.actions.set('terms', false)
    await kit.checks.isUnchecked('terms')
  })
})
