import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createDraft } from '../draft'
import { DraftsList } from './DraftsList'

const rec = (id: string, name: string) => ({
  draft: createDraft({ id, name, base: 'agrippa' }),
  updatedAt: 1000,
})

const setup = () => {
  const on = {
    onOpen: vi.fn(),
    onDuplicate: vi.fn(),
    onRename: vi.fn(),
    onDelete: vi.fn(),
  }
  render(<DraftsList records={[rec('a', 'Alpha'), rec('b', 'Beta')]} currentId="a" {...on} />)
  return on
}

describe('DraftsList', () => {
  it('says so when empty', () => {
    render(
      <DraftsList
        records={[]}
        currentId="x"
        onOpen={vi.fn()}
        onDuplicate={vi.fn()}
        onRename={vi.fn()}
        onDelete={vi.fn()}
      />,
    )
    expect(screen.getByText('No saved drafts yet.')).toBeTruthy()
  })

  it('opens, duplicates and deletes a draft; the open one cannot be opened again', () => {
    const on = setup()
    const open = screen.getAllByText('Open') as HTMLButtonElement[]
    expect(open[0].disabled).toBe(true)
    fireEvent.click(open[1])
    expect(on.onOpen).toHaveBeenCalledWith('b')
    fireEvent.click(screen.getAllByText('Duplicate')[0])
    expect(on.onDuplicate).toHaveBeenCalledWith('a')
    fireEvent.click(screen.getAllByText('Delete')[1])
    expect(on.onDelete).toHaveBeenCalledWith('b')
  })

  it('renames with the form and can cancel', () => {
    const on = setup()
    fireEvent.click(screen.getAllByText('Rename')[1])
    const input = screen.getByLabelText('Draft name') as HTMLInputElement
    expect(input.value).toBe('Beta')
    fireEvent.change(input, { target: { value: 'Gamma' } })
    fireEvent.click(screen.getByText('Save name'))
    expect(on.onRename).toHaveBeenCalledWith('b', 'Gamma')
    expect(screen.queryByLabelText('Draft name')).toBeNull()
    fireEvent.click(screen.getAllByText('Rename')[0])
    fireEvent.click(screen.getByText('Cancel'))
    expect(screen.queryByLabelText('Draft name')).toBeNull()
  })
})
