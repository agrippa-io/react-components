import { managerScheme, systemPrefersDark } from './managerTheme'

describe('managerTheme', () => {
  it('follows light and dark directly', () => {
    expect(managerScheme('light', true)).toBe('light')
    expect(managerScheme('dark', false)).toBe('dark')
  })

  it('uses the OS preference for system and unknown values', () => {
    expect(managerScheme('system', true)).toBe('dark')
    expect(managerScheme('system', false)).toBe('light')
    expect(managerScheme(undefined, true)).toBe('dark')
  })

  it('reads prefers-color-scheme, and is false without matchMedia', () => {
    const win = { matchMedia: () => ({ matches: true }) } as unknown as Window
    expect(systemPrefersDark(win)).toBe(true)
    expect(systemPrefersDark({} as Window)).toBe(false)
  })
})
