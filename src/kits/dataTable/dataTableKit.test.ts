import { bindKit, fakePanel } from '../testing'
import { dataTableKit } from './dataTableKit'

describe('dataTableKit', () => {
  const setup = (rows = 3) => {
    const panel = fakePanel({
      users: {},
      'users.row': { count: rows },
      'users.empty': { visible: rows === 0 },
      'users.search': {},
      'users.loading': { count: 2 },
      'users.header.name': {},
      'users.cell.0.name': { value: ' Ada ' },
    })
    return { ...panel, kit: bindKit(dataTableKit, panel.ctx) }
  }

  it('sorts and opens cells', async () => {
    const { kit, state } = setup()
    await kit.actions.sortBy('users', 'name')
    await kit.actions.openCell('users', 0, 'name')
    expect(state['users.header.name'].clicks).toBe(1)
    expect(state['users.cell.0.name'].clicks).toBe(1)
  })

  it('searches and recognises loading rows', async () => {
    const { kit, state } = setup()
    await kit.actions.search('users', 'ada')
    expect(state['users.search'].value).toBe('ada')
    await kit.checks.isLoading('users')
    state['users.loading'].count = 0
    await expect(kit.checks.isLoading('users')).rejects.toThrow('no loading rows')
  })

  it('fails when the table is not visible', async () => {
    const { kit, state } = setup()
    state.users.visible = false
    await expect(kit.checks.isVisible('users')).rejects.toThrow('is not visible')
  })

  it('checks rows and cells', async () => {
    const { kit } = setup()
    await kit.checks.isVisible('users')
    await kit.checks.hasRowCount('users', 3)
    await kit.checks.hasCell('users', 0, 'name', 'Ada')
    await expect(kit.checks.hasRowCount('users', 2)).rejects.toThrow('has 3 rows, expected 2')
    await expect(kit.checks.hasCell('users', 0, 'name', 'Bob')).rejects.toThrow('expected "Bob"')
    await expect(kit.checks.isEmpty('users')).rejects.toThrow('has 3 rows')
  })

  it('recognises the empty state', async () => {
    const { kit, state } = setup(0)
    await kit.checks.isEmpty('users')
    state['users.empty'].visible = false
    await expect(kit.checks.isEmpty('users')).rejects.toThrow('no empty state')
  })
})
