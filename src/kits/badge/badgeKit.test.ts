import { bindKit, fakePanel } from '../testing'
import { badgeKit } from './badgeKit'

describe('badgeKit', () => {
  it('checks the count, visibility and absence', async () => {
    const panel = fakePanel({
      unread: { value: '3' },
      capped: { value: '99+' },
      none: { count: 0, visible: false },
    })
    const kit = bindKit(badgeKit, panel.ctx)
    await kit.checks.isVisible('unread')
    await kit.checks.hasCount('unread', 3)
    await kit.checks.hasCount('capped', '99+')
    await kit.checks.isAbsent('none')
    await expect(kit.checks.hasCount('unread', 4)).rejects.toThrow('shows "3"')
    await expect(kit.checks.isAbsent('unread')).rejects.toThrow('is on the page')
    await expect(kit.checks.isVisible('none')).rejects.toThrow('is not visible')
  })
})
