import { describe, expect, it } from 'vitest'
import * as f from './groupC'

// Each builder gives stable data, takes overrides and lists. Covers the whole fixtures file.
describe('tracker fixtures, group C', () => {
  const builders = Object.entries(f).filter(([name]) => name.startsWith('build'))

  it('exports builders', () => {
    expect(builders.length).toBeGreaterThan(60)
  })

  it.each(builders)('%s builds, lists and is stable', (_name, build) => {
    const b = build as unknown as {
      (o?: object, i?: number): unknown
      list: (n: number, o?: object) => unknown[]
      reset: () => void
    }
    b.reset()
    const first = b()
    expect(first).toBeDefined()
    expect(b.list(2)).toHaveLength(2)
    b.reset()
    expect(b()).toEqual(first)
    expect(b({}, 3)).toBeDefined()
  })

  it('applies overrides and calls the callbacks', async () => {
    expect(f.buildSessionHeader({ state: 'failed' }).state).toBe('failed')
    expect(f.buildLiveCrumb.list(3).map((c) => c.level)).toEqual(['epic', 'stage', 'step'])
    expect(f.buildGuideProgress({}, 2).by.kind).toBe('session')
    expect(f.buildCredential({}, 2).lastUsedAt).toBeNull()
    expect(f.buildResolvedCredentialRow({}, 2).connectionText).toBeNull()
    expect(f.buildDiffLine({}, 2).op).toBe('+')
    const props = f.buildCredentialsPanelProps()
    await props.onSave('x', { value: 'v' })
    await props.onRemove('x')
    f.buildSessionTerminalProps().onOpen()
    await f.buildSessionComposerProps().onSend('hi', false)
    f.buildInputRequestCardProps().onAnswer({ answer: true })
    f.buildAccountControlsProps().onSignOut()
  })
})
