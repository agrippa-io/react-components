import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ADDON_ID, PANEL_ID, TOOL_ID } from './constants'
import { registerThemeBuilder } from './register'
import { encodeDraft } from './share'
import { createDraft } from './draft'
import { STORAGE_KEY } from './drafts'

vi.mock('storybook/manager-api', () => ({ types: { PANEL: 'panel', TOOL: 'tool' } }))
vi.mock('storybook/theming', () => {
  const theme = { color: { defaultText: '#111' }, typography: { size: { s2: 13 } } }
  const styled = {
    div: (style: any) => (props: object) => (
      <div style={typeof style === 'function' ? style({ theme }) : style} {...props} />
    ),
  }
  return { styled }
})
vi.mock('storybook/internal/components', () => ({
  IconButton: (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...props} />,
}))

const setup = (withNewTheme = false, serverPresent?: boolean) => {
  const added: Record<string, Record<string, any>> = {}
  const api = { togglePanel: vi.fn(), setSelectedPanel: vi.fn(), selectStory: vi.fn() }
  const ids: string[] = []
  registerThemeBuilder({
    register: (id, cb) => {
      ids.push(id)
      cb(api)
    },
    add: (id, addon) => {
      added[id] = addon
    },
    channel: { emit: vi.fn(), on: vi.fn(), off: vi.fn() },
    bases: () => ['agrippa', 'dev-portal'],
    serverPresent,
    ...(withNewTheme && {
      newTheme: () => ({ existingIds: ['agrippa', 'dev-portal'], resolveMode: () => ({}) }),
    }),
  })
  return { added, api, ids }
}

describe('registerThemeBuilder', () => {
  it('registers one addon with a Theme panel and a tool', () => {
    const { added, ids } = setup()
    expect(ids).toEqual([ADDON_ID])
    expect(added[PANEL_ID].title).toBe('Theme')
    expect(added[PANEL_ID].type).toBe('panel')
    expect(added[TOOL_ID].type).toBe('tool')
  })

  it('draws the panel only while its tab is active', () => {
    const { added } = setup()
    expect(added[PANEL_ID].render({ active: false })).toBeNull()
    render(added[PANEL_ID].render({ active: true }))
    expect(screen.getByTestId('theme-builder-panel')).toBeTruthy()
  })

  it('offers "New from…" when the registry gives access', () => {
    const { added } = setup(true)
    render(added[PANEL_ID].render({ active: true }))
    expect(screen.getByRole('button', { name: 'New from…' })).toBeTruthy()
  })

  it('offers "Save to repo" only when the server side is present', () => {
    const on = setup(false, true)
    const { unmount } = render(on.added[PANEL_ID].render({ active: true }))
    expect(screen.getByRole('button', { name: 'Save to repo' })).toBeTruthy()
    unmount()
    const off = setup(false, false)
    render(off.added[PANEL_ID].render({ active: true }))
    expect(screen.queryByRole('button', { name: 'Save to repo' })).toBeNull()
  })

  it('shows the tool in story view only', () => {
    const { added } = setup()
    expect(added[TOOL_ID].match({ viewMode: 'story' })).toBe(true)
    expect(added[TOOL_ID].match({ viewMode: 'docs' })).toBe(false)
  })

  it('opens the panel from the tool', () => {
    const { added, api } = setup()
    render(added[TOOL_ID].render())
    fireEvent.click(screen.getByRole('button', { name: 'Open the Theme panel' }))
    expect(api.togglePanel).toHaveBeenCalledWith(true)
    expect(api.setSelectedPanel).toHaveBeenCalledWith(PANEL_ID)
  })

  it('opens a sheet story from the panel shortcut', () => {
    const { added, api } = setup()
    render(added[PANEL_ID].render({ active: true }))
    fireEvent.click(screen.getByRole('button', { name: 'Page' }))
    expect(api.selectStory).toHaveBeenCalledWith('themes-sheet-page--default')
  })

  it('loads a draft from a share link, keeps it in the drafts and drops the hash', async () => {
    window.localStorage.clear()
    const shared = createDraft({ id: 'shared', name: 'Shared', base: 'agrippa' })
    window.location.hash = `#theme-draft=${await encodeDraft(shared)}`
    setup()
    await vi.waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEY)).toContain('"shared"')
    })
    await vi.waitFor(() => expect(window.location.hash).toBe(''))
    window.localStorage.clear()
  })

  it('ignores a hash that is not a share link', async () => {
    window.localStorage.clear()
    window.location.hash = '#other'
    setup()
    await Promise.resolve()
    expect(window.location.hash).toBe('#other')
    window.location.hash = ''
  })
})
