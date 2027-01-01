import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { setValue } from '../draft'
import { Panel } from '../Panel'
import { createStore } from '../store'
import { createDrafts } from './drafts'

vi.mock('storybook/theming', () => {
  const theme = { color: { defaultText: '#111' }, typography: { size: { s2: 13 } } }
  const styled = {
    div: (style: any) => (props: object) => (
      <div style={typeof style === 'function' ? style({ theme }) : style} {...props} />
    ),
  }
  return { styled }
})

const setup = () => {
  const data = new Map<string, string>()
  const drafts = createDrafts({
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  })
  const store = createStore('agrippa', { publish: vi.fn(), dispose: vi.fn() }, drafts)
  render(<Panel store={store} bases={['agrippa']} tabs={[]} drafts={drafts} />)
  fireEvent.click(screen.getByRole('button', { name: 'Drafts' }))
  return { store, drafts }
}

const edit = (v: string) => ({
  type: 'edit' as const,
  edit: (d: any) => setValue(d, 'light', ['mui', 'palette', 'primary', 'main'], v),
})

describe('Panel drafts list', () => {
  it('is hidden without drafts', () => {
    render(
      <Panel
        store={createStore('a', { publish: vi.fn(), dispose: vi.fn() })}
        bases={['a']}
        tabs={[]}
      />,
    )
    expect(screen.queryByRole('button', { name: 'Drafts' })).toBeNull()
  })

  it('duplicates, opens, renames and deletes', () => {
    const { store, drafts } = setup()
    expect(screen.getByText('No saved drafts yet.')).toBeTruthy()
    store.dispatch(edit('#f00'))
    fireEvent.click(screen.getByRole('button', { name: 'Drafts' }))
    fireEvent.click(screen.getByRole('button', { name: 'Drafts' }))
    fireEvent.click(screen.getByText('Duplicate'))
    expect(
      drafts
        .list()
        .map((r) => r.draft.id)
        .sort(),
    ).toEqual(['draft', 'draft-copy'])

    // open the copy
    fireEvent.click(screen.getAllByText('Open').find((b) => !(b as HTMLButtonElement).disabled)!)
    expect(store.get().history.present.id).toBe('draft-copy')
    expect(store.get().history.present.name).toBe('Draft copy')

    // rename the open one (goes through the store) and another (goes to storage)
    fireEvent.click(screen.getAllByText('Rename')[0])
    fireEvent.change(screen.getByLabelText('Draft name'), { target: { value: 'Renamed' } })
    fireEvent.click(screen.getByText('Save name'))
    expect(store.get().history.present.name).toBe('Renamed')
    expect(drafts.get('draft-copy')?.draft.name).toBe('Renamed')
    fireEvent.click(screen.getAllByText('Rename')[0])
    fireEvent.change(screen.getByLabelText('Draft name'), { target: { value: '  ' } })
    fireEvent.click(screen.getByText('Save name'))
    expect(store.get().history.present.name).toBe('Renamed')
    const other = screen.getAllByText('Rename')[1]
    fireEvent.click(other)
    fireEvent.change(screen.getByLabelText('Draft name'), { target: { value: 'Other' } })
    fireEvent.click(screen.getByText('Save name'))
    expect(drafts.get('draft')?.draft.name).toBe('Other')

    // delete a saved one, then the open one (starts a blank draft)
    fireEvent.click(screen.getAllByText('Delete')[0])
    expect(drafts.get('draft')).toBeUndefined()
    fireEvent.click(screen.getAllByText('Delete')[0])
    expect(drafts.list()).toEqual([])
    expect(store.get().history.present).toMatchObject({ id: 'draft', name: 'Draft' })
  })

  it('ignores opening a draft that is gone', () => {
    const { store, drafts } = setup()
    store.dispatch(edit('#f00'))
    fireEvent.click(screen.getByRole('button', { name: 'Drafts' }))
    fireEvent.click(screen.getByRole('button', { name: 'Drafts' }))
    drafts.duplicate('draft')
    fireEvent.click(screen.getByRole('button', { name: 'Drafts' }))
    fireEvent.click(screen.getByRole('button', { name: 'Drafts' }))
    const open = screen.getAllByText('Open').find((b) => !(b as HTMLButtonElement).disabled)!
    drafts.remove('draft-copy')
    fireEvent.click(open)
    expect(store.get().history.present.id).toBe('draft')
  })
})
