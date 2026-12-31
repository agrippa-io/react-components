import { bindKit, fakePanel } from '../testing'
import { pillKit } from './pillKit'

describe('pillKit', () => {
  it('checks the label and visibility', async () => {
    const panel = fakePanel({ state: { value: ' Past due ' }, hidden: { visible: false } })
    const kit = bindKit(pillKit, panel.ctx)
    await kit.checks.isVisible('state')
    await kit.checks.hasLabel('state', 'Past due')
    await expect(kit.checks.hasLabel('state', 'Paid')).rejects.toThrow('shows "Past due"')
    await expect(kit.checks.isVisible('hidden')).rejects.toThrow('is not visible')
  })
})
