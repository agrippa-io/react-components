import { commonChecks, fail, fieldKit, hasValue } from './kit'
import { bindKit, fakePanel } from './testing'

describe('fieldKit', () => {
  it('freezes the kit and gives it no uses', () => {
    const kit = fieldKit({ name: 'x', actions: {}, checks: {} })
    expect(Object.isFrozen(kit)).toBe(true)
    expect(kit.uses).toEqual([])
  })

  it('rejects a name that is both an action and a check', () => {
    expect(() =>
      fieldKit({ name: 'x', actions: { a: async () => {} }, checks: { a: async () => {} } }),
    ).toThrow('"a" is both an action and a check')
  })

  it('fail names the kit, check and id', () => {
    expect(() => fail('k', 'c', 'i', 'bad')).toThrow('k.c("i"): bad')
  })
})

describe('commonChecks', () => {
  const kit = fieldKit({
    name: 'common',
    actions: {},
    checks: { ...commonChecks('common'), hasValue: hasValue('common') },
  })
  const run = (fields: Parameters<typeof fakePanel>[0]) =>
    bindKit(kit, fakePanel(fields).ctx).checks

  it('passes on a visible, enabled field without an error', async () => {
    const checks = run({ f: { value: 'a' } })
    await checks.isVisible('f')
    await checks.isEnabled('f')
    await checks.hasNoError('f')
    await checks.hasValue('f', 'a')
  })

  it('fails with a readable message', async () => {
    const checks = run({ f: { value: 'a', visible: false, enabled: false, error: 'Required' } })
    await expect(checks.isVisible('f')).rejects.toThrow('not visible')
    await expect(checks.isEnabled('f')).rejects.toThrow('disabled')
    await checks.isDisabled('f')
    await expect(checks.hasNoError('f')).rejects.toThrow('has the error "Required"')
    await expect(checks.hasValue('f', 'b')).rejects.toThrow('value is "a", expected "b"')
  })

  it('hasError passes on any error or on the exact message', async () => {
    const checks = run({ f: { error: 'Required' }, g: {} })
    await checks.hasError('f')
    await checks.hasError('f', 'Required')
    await expect(checks.hasError('f', 'Other')).rejects.toThrow(
      'shows "Required", expected "Other"',
    )
    await expect(checks.hasError('g')).rejects.toThrow('shows no error')
  })

  it('isDisabled fails on an enabled field', async () => {
    await expect(run({ f: {} }).isDisabled('f')).rejects.toThrow('is enabled')
  })
})

describe('fakePanel', () => {
  it('throws on an unknown id', async () => {
    const { ctx } = fakePanel({})
    await expect(ctx.node('nope').value()).rejects.toThrow('no element "nope"')
  })

  it('implements the rest of a node', async () => {
    const { ctx, state } = fakePanel({ f: {} })
    const node = ctx.node('f')
    await node.click()
    await node.select()
    expect(state.f.value).toBe('')
    expect(await node.text()).toBe('')
    expect(await node.count()).toBe(1)
  })
})
