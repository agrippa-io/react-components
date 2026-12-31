import { render, screen } from '@testing-library/react'
import { useTheme } from '@mui/material/styles'
import { describe, expect, it, vi } from 'vitest'
import { DesignThemeProvider, getDesignTheme, getThemeDefinition } from '../../../../src/theme'
import { setValue, createDraft } from '../draft'
import { EVENTS } from '../channel'
import type { ChannelLike, ThemeBuilderState } from '../channel'
import { DRAFT_SUFFIX, createApplier } from './apply'
import { createDraftDecorator } from './Decorator'

const fakeChannel = () => {
  const emit = vi.fn()
  const channel: ChannelLike = { emit, on: vi.fn(), off: vi.fn() }
  return { channel, emit }
}

const base = createDraft({ id: 'my-draft', name: 'Mine', base: 'agrippa' })
const edited = setValue(base, 'light', ['mui', 'palette', 'primary', 'main'], '#ff0000')
const state = (draft: ThemeBuilderState['draft'], selectedId: string | null = null) => ({
  draft,
  selectedId,
})

describe('createApplier', () => {
  it('registers a good draft as "(draft)", reports no error and asks for a redraw', () => {
    const { channel, emit } = fakeChannel()
    const onApplied = vi.fn()
    const applier = createApplier(channel, onApplied)
    applier.apply(state(edited, 'my-draft'))
    expect(getThemeDefinition('my-draft')?.name).toBe(`Mine${DRAFT_SUFFIX}`)
    expect(getDesignTheme('my-draft', 'light').palette.primary.main).toBe('#ff0000')
    expect(emit).toHaveBeenCalledWith(EVENTS.DRAFT_ERROR, { id: 'my-draft', error: null })
    expect(onApplied).toHaveBeenCalledTimes(1)
    expect(applier.activeId(state(edited, 'my-draft'))).toBe('my-draft')
  })

  it('works without an onApplied callback', () => {
    const applier = createApplier(fakeChannel().channel)
    expect(() => applier.apply(state(edited))).not.toThrow()
  })

  it('re-registers on every change', () => {
    const applier = createApplier(fakeChannel().channel)
    applier.apply(state(edited))
    const next = setValue(edited, 'light', ['mui', 'palette', 'primary', 'main'], '#00ff00')
    applier.apply(state(next))
    expect(getDesignTheme('my-draft', 'light').palette.primary.main).toBe('#00ff00')
  })

  it('keeps the last good theme and reports when a draft cannot be built', () => {
    const { channel, emit } = fakeChannel()
    const onApplied = vi.fn()
    const applier = createApplier(channel, onApplied)
    applier.apply(state(edited, 'my-draft'))
    onApplied.mockClear()
    const bad = setValue(
      edited,
      'dark',
      ['mui', 'palette', 'primary'],
      'not-a-palette-object' as never,
    )
    applier.apply(state(bad, 'my-draft'))
    const last = emit.mock.calls.at(-1)!
    expect(last[0]).toBe(EVENTS.DRAFT_ERROR)
    expect(last[1].error).toEqual(expect.any(String))
    expect(onApplied).not.toHaveBeenCalled()
    expect(getDesignTheme('my-draft', 'light').palette.primary.main).toBe('#ff0000')
    expect(applier.activeId(state(bad, 'my-draft'))).toBe('my-draft')
  })

  it('rejects an unknown base and a built-in id, and names a non-Error throw', () => {
    const { channel, emit } = fakeChannel()
    const applier = createApplier(channel)
    applier.apply(state({ ...base, id: 'orphan', base: 'nope' }))
    expect(emit.mock.calls.at(-1)![1].error).toMatch(/base theme "nope"/)
    applier.apply(state({ ...base, id: 'agrippa' }))
    expect(emit.mock.calls.at(-1)![1].error).toMatch(/built-in/)
    expect(getThemeDefinition('agrippa')?.name).not.toMatch(/draft/)
    applier.apply(state({ ...base, id: 'cyc', base: 'cyc2' }))
    expect(emit.mock.calls.at(-1)![1].error).toEqual(expect.any(String))
  })

  it('reports a cleared draft and is inactive without a registered, selected draft', () => {
    const { channel, emit } = fakeChannel()
    const applier = createApplier(channel)
    applier.apply(state(null))
    expect(emit).toHaveBeenCalledWith(EVENTS.DRAFT_ERROR, { id: null, error: null })
    expect(applier.activeId(state(null))).toBeNull()
    expect(applier.activeId(state(edited, 'other'))).toBeNull()
    const unbuilt = { ...edited, id: 'never-built' }
    expect(applier.activeId(state(unbuilt, 'never-built'))).toBeNull()
  })

  it('stringifies a non-Error failure', () => {
    const { channel, emit } = fakeChannel()
    const applier = createApplier(channel)
    const draft = { ...base, id: 'weird' }
    Object.defineProperty(draft, 'patch', {
      get() {
        throw 'plain string'
      },
    })
    applier.apply(state(draft))
    expect(emit.mock.calls.at(-1)![1].error).toBe('plain string')
  })
})

const Probe = () => <span data-testid="c">{useTheme().palette.primary.main}</span>

describe('createDraftDecorator', () => {
  const run = (s: ThemeBuilderState, mode?: 'dark') => {
    const applier = createApplier(fakeChannel().channel)
    applier.apply(s)
    const decorate = createDraftDecorator(applier, () => s)
    render(
      <DesignThemeProvider theme="agrippa" mode="light">
        {decorate(Probe, { globals: mode ? { mode } : undefined })}
      </DesignThemeProvider>,
    )
    return screen.getByTestId('c').textContent
  }

  it('leaves the story to the selector when no draft is selected', () => {
    expect(run(state(edited, null))).toBe(getDesignTheme('agrippa', 'light').palette.primary.main)
  })

  it('draws the story in the selected draft', () => {
    expect(run(state(edited, 'my-draft'))).toBe('#ff0000')
  })

  it('follows the mode global', () => {
    expect(run(state(edited, 'my-draft'), 'dark')).toBe(
      getDesignTheme('my-draft', 'dark').palette.primary.main,
    )
  })
})
