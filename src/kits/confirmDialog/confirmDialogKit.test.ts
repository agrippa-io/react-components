import { bindKit, fakePanel } from '../testing'
import { confirmDialogKit } from './confirmDialogKit'

describe('confirmDialogKit', () => {
  const setup = (visible = true) => {
    const panel = fakePanel({
      dlg: { visible },
      'dlg.title': { value: 'Delete?' },
      'dlg.message': { value: 'This cannot be undone.' },
      'dlg.confirm': {},
      'dlg.cancel': {},
    })
    return { ...panel, kit: bindKit(confirmDialogKit, panel.ctx) }
  }

  it('confirms, cancels and dismisses', async () => {
    const { kit, state } = setup()
    await kit.actions.confirm('dlg')
    await kit.actions.cancel('dlg')
    await kit.actions.dismiss('dlg')
    expect(state['dlg.confirm'].clicks).toBe(1)
    expect(state['dlg.cancel'].clicks).toBe(1)
    expect(state.dlg.keys).toEqual(['Escape'])
  })

  it('checks open state and texts', async () => {
    const { kit, state } = setup()
    await kit.checks.isOpen('dlg')
    await kit.checks.hasTitle('dlg', 'Delete?')
    await kit.checks.hasMessage('dlg', 'This cannot be undone.')
    await kit.checks.confirmIsEnabled('dlg')
    await expect(kit.checks.isClosed('dlg')).rejects.toThrow('still open')
    await expect(kit.checks.hasTitle('dlg', 'x')).rejects.toThrow('expected "x"')
    await expect(kit.checks.hasMessage('dlg', 'x')).rejects.toThrow('expected "x"')
    state['dlg.confirm'].enabled = false
    await expect(kit.checks.confirmIsEnabled('dlg')).rejects.toThrow('disabled')
  })

  it('knows when closed', async () => {
    const { kit } = setup(false)
    await kit.checks.isClosed('dlg')
    await expect(kit.checks.isOpen('dlg')).rejects.toThrow('not open')
  })
})
