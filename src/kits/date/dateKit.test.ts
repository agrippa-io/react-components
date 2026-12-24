import { bindKit, fakePanel } from '../testing'
import { dateKit, toIsoDate } from './dateKit'

describe('toIsoDate', () => {
  it('accepts an ISO string and a Date', () => {
    expect(toIsoDate('2027-01-05')).toBe('2027-01-05')
    expect(toIsoDate(new Date('2027-01-05T10:00:00Z'))).toBe('2027-01-05')
  })
  it('rejects anything else', () => {
    expect(() => toIsoDate('05/01/2027')).toThrow('not a YYYY-MM-DD date')
  })
})

describe('dateKit', () => {
  const setup = () => {
    const panel = fakePanel({ birthday: {} })
    return { ...panel, kit: bindKit(dateKit, panel.ctx) }
  }

  it('sets and checks a date', async () => {
    const { kit, state } = setup()
    await kit.actions.setDate('birthday', '2027-01-05')
    expect(state.birthday.value).toBe('2027-01-05')
    await kit.checks.hasDate('birthday', new Date('2027-01-05T00:00:00Z'))
    await kit.checks.hasValue('birthday', '2027-01-05')
    await expect(kit.checks.hasDate('birthday', '2027-01-06')).rejects.toThrow(
      'expected "2027-01-06"',
    )
  })

  it('refuses a malformed date before touching the page', async () => {
    const { kit, state } = setup()
    await expect(kit.actions.setDate('birthday', 'tomorrow')).rejects.toThrow('YYYY-MM-DD')
    expect(state.birthday.value).toBe('')
  })

  it('clears the date', async () => {
    const { kit } = setup()
    await kit.actions.setDate('birthday', '2027-01-05')
    await expect(kit.checks.isEmpty('birthday')).rejects.toThrow('expected empty')
    await kit.actions.clear('birthday')
    await kit.checks.isEmpty('birthday')
  })
})
