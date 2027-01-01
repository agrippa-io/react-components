import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { setValue } from './draft'
import { defaultTabs, Panel } from './Panel'
import { createStore } from './store'

vi.mock('storybook/theming', () => {
  const theme = { color: { defaultText: '#111' }, typography: { size: { s2: 13 } } }
  const styled = {
    div: (style: any) => (props: object) => (
      <div style={typeof style === 'function' ? style({ theme }) : style} {...props} />
    ),
  }
  return { styled }
})

const setup = (tabs?: Parameters<typeof Panel>[0]['tabs']) => {
  const owner = { publish: vi.fn(), dispose: vi.fn() }
  const store = createStore('agrippa', owner)
  render(<Panel store={store} bases={['agrippa', 'dev-portal']} tabs={tabs} />)
  return { store, owner }
}

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement

// The palette editor builds a full MUI theme per render: allow for a busy machine.
vi.setConfig({ testTimeout: 30000 })

describe('Panel', () => {
  it('starts with no changes and the controls that need history disabled', () => {
    setup()
    expect(screen.getByTestId('theme-builder-count').textContent).toBe('0 changed values')
    expect(button('Undo').disabled).toBe(true)
    expect(button('Redo').disabled).toBe(true)
    expect(button('Reset').disabled).toBe(true)
  })

  it('picks the base theme and the mode', () => {
    const { store } = setup()
    fireEvent.change(screen.getByLabelText('Base theme'), { target: { value: 'dev-portal' } })
    expect(store.get().history.present.base).toBe('dev-portal')
    fireEvent.click(button('dark'))
    expect(store.get().mode).toBe('dark')
    expect(button('dark').getAttribute('aria-pressed')).toBe('true')
    expect(button('light').getAttribute('aria-pressed')).toBe('false')
  })

  it('counts edits, undoes, redoes and resets', () => {
    const { store, owner } = setup()
    act(() =>
      store.dispatch({
        type: 'edit',
        edit: (d) => setValue(d, 'light', ['mui', 'palette', 'primary', 'main'], '#f00'),
      }),
    )
    expect(screen.getByTestId('theme-builder-count').textContent).toBe('1 changed value')
    expect(owner.publish).toHaveBeenCalledTimes(2)
    fireEvent.click(button('Undo'))
    expect(screen.getByTestId('theme-builder-count').textContent).toBe('0 changed values')
    fireEvent.click(button('Redo'))
    expect(screen.getByTestId('theme-builder-count').textContent).toBe('1 changed value')
    fireEvent.click(button('Reset'))
    expect(screen.getByTestId('theme-builder-count').textContent).toBe('0 changed values')
  })

  it('shows one tab at a time and passes the draft to its editor', () => {
    const render1 = vi.fn(({ draft, mode }) => (
      <p>
        editor {draft.base} {mode}
      </p>
    ))
    setup([
      { id: 'a', title: 'A', render: render1 },
      { id: 'b', title: 'B', render: () => <p>second</p> },
    ])
    expect(screen.getByText('editor agrippa light')).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: 'B' }))
    expect(screen.getByText('second')).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'B' }).getAttribute('aria-selected')).toBe('true')
  })

  it('an editor can edit through the panel', () => {
    const { store } = setup([
      {
        id: 'a',
        title: 'A',
        render: ({ edit }) => (
          <button
            onClick={() => edit((d) => setValue(d, 'dark', ['mui', 'shape', 'borderRadius'], 4))}
          >
            go
          </button>
        ),
      },
    ])
    fireEvent.click(button('go'))
    expect(store.get().history.present.patch.dark).toEqual({ mui: { shape: { borderRadius: 4 } } })
  })

  it('lists the tabs of the editors by default, typography a real editor', () => {
    setup()
    expect(screen.getAllByRole('tab')).toHaveLength(defaultTabs.length)
    expect(screen.getByTestId('palette-editor')).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: 'Typography' }))
    expect(screen.getByTestId('theme-builder-typography')).toBeTruthy()
    // Every tab draws, whether it is an editor or still a placeholder.
    for (const t of defaultTabs) {
      fireEvent.click(screen.getByRole('tab', { name: t.title }))
      expect(screen.getByRole('tabpanel').childNodes.length).toBeGreaterThan(0)
    }
  })

  it('draws an empty body with no tabs', () => {
    setup([])
    expect(screen.queryAllByRole('tab')).toHaveLength(0)
  })

  it('lets a tab open another tab on a value', () => {
    const seen: unknown[] = []
    const tabs = [
      {
        id: 'a',
        title: 'A',
        render: (p: any) => (
          <button type="button" onClick={() => p.go('b', ['mui', 'x'])}>
            jump
          </button>
        ),
      },
      {
        id: 'b',
        title: 'B',
        render: (p: any) => <span>{(seen.push(p.focus), 'in b')}</span>,
      },
    ]
    setup(tabs)
    fireEvent.click(button('jump'))
    expect(screen.getByText('in b')).toBeTruthy()
    expect(seen[seen.length - 1]).toEqual(['mui', 'x'])
    fireEvent.click(screen.getByRole('tab', { name: 'A' }))
    fireEvent.click(button('jump'))
  })

  it('opens the raw JSON editor and applies an edit to the draft', () => {
    const { store } = setup()
    fireEvent.click(screen.getByRole('tab', { name: 'Raw JSON' }))
    const next = {
      id: 'draft',
      name: 'Renamed',
      extends: 'agrippa',
      modes: { light: {}, dark: {} },
    }
    fireEvent.change(screen.getByLabelText('Raw JSON'), { target: { value: JSON.stringify(next) } })
    expect(store.get().history.present.name).toBe('Renamed')
  })

  it('starts a new theme from the "New from…" dialog and drops the old draft', () => {
    const owner = { publish: vi.fn(), dispose: vi.fn() }
    const store = createStore('agrippa', owner)
    render(
      <Panel
        store={store}
        bases={['agrippa', 'dev-portal']}
        tabs={[]}
        newTheme={{ existingIds: ['agrippa', 'dev-portal'], resolveMode: () => ({}) }}
      />,
    )
    fireEvent.click(button('New from…'))
    fireEvent.click(button('Cancel'))
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(button('New from…'))
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ocean' } })
    fireEvent.click(button('Start'))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(store.get().history.present).toMatchObject({ id: 'ocean', name: 'Ocean' })
  })

  it('offers no "New from…" without registry access', () => {
    setup()
    expect(screen.queryByRole('button', { name: 'New from…' })).toBeNull()
  })

  it('loads an imported definition as the draft', async () => {
    const { store } = setup()
    const json = '{"id":"imp","name":"Imp","extends":"dev-portal","modes":{"light":{},"dark":{}}}'
    fireEvent.change(screen.getByLabelText('Import file'), {
      target: { files: [new File([json], 'imp.json')] },
    })
    await screen.findByDisplayValue('dev-portal')
    expect(store.get().history.present).toMatchObject({ id: 'imp', base: 'dev-portal' })
  })
})
