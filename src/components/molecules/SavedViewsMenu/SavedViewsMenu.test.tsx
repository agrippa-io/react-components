import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { SavedViewsMenu } from './SavedViewsMenu'

const views = [
  { id: '1', name: 'Mine' },
  { id: '2', name: 'Team' },
]

describe('SavedViewsMenu', () => {
  it('applies, deletes and saves', () => {
    const onApply = vi.fn()
    const onDelete = vi.fn()
    const onSave = vi.fn()
    render(
      <SavedViewsMenu
        views={views}
        activeId="2"
        onApply={onApply}
        onDelete={onDelete}
        onSave={onSave}
        ui="sv"
      />,
    )
    expect(document.querySelector('[data-ui="sv"]')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Saved views' }))
    expect(screen.getByRole('menuitem', { name: /Team/ }).className).toContain('Mui-selected')
    fireEvent.click(screen.getByRole('button', { name: 'Delete Mine' }))
    expect(onDelete).toHaveBeenCalledWith('1')
    expect(onApply).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('Mine'))
    expect(onApply).toHaveBeenCalledWith('1')
    fireEvent.click(screen.getByRole('button', { name: 'Saved views' }))
    fireEvent.click(screen.getByText('Save current view'))
    expect(onSave).toHaveBeenCalled()
  })

  it('says when there are none', () => {
    render(<SavedViewsMenu views={[]} onApply={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Saved views' }))
    expect(screen.getByText('No saved views')).toBeTruthy()
  })
})
