import { bindKit, fakePanel } from '../testing'
import { linkKit } from './linkKit'

describe('linkKit', () => {
  it('clicks and checks the text', async () => {
    const panel = fakePanel({ docs: { value: 'Docs' }, hidden: { visible: false } })
    const kit = bindKit(linkKit, panel.ctx)
    await kit.actions.click('docs')
    expect(panel.state.docs?.clicks).toBe(1)
    await kit.checks.isVisible('docs')
    await kit.checks.hasText('docs', 'Docs')
    await expect(kit.checks.hasText('docs', 'Home')).rejects.toThrow('expected "Home"')
    await expect(kit.checks.isVisible('hidden')).rejects.toThrow('is not visible')
  })
})
