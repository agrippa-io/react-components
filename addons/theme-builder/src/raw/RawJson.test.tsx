import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createDraft, setValue } from '../draft'
import { RawJson } from './RawJson'

const base = createDraft({ id: 'mine', name: 'Mine', base: 'agrippa' })
const box = () => screen.getByLabelText('Raw JSON') as HTMLTextAreaElement

describe('RawJson', () => {
  it('applies valid text and lists no problems', () => {
    const edit = vi.fn()
    render(<RawJson draft={base} mode="light" edit={edit} />)
    const next = JSON.stringify({
      id: 'mine',
      name: 'New',
      extends: 'agrippa',
      modes: { light: {}, dark: {} },
    })
    fireEvent.change(box(), { target: { value: next } })
    expect(edit).toHaveBeenCalledTimes(1)
    expect(edit.mock.calls[0][0](base).name).toBe('New')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('refuses invalid text, shows the path and does not edit', () => {
    const edit = vi.fn()
    render(<RawJson draft={base} mode="light" edit={edit} />)
    fireEvent.change(box(), {
      target: { value: JSON.stringify({ id: 'BAD', name: 'x', modes: { light: {}, dark: {} } }) },
    })
    expect(edit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert').textContent).toContain('id')
    expect(box().getAttribute('aria-invalid')).toBe('true')
  })

  it('switches to the patch view', () => {
    render(<RawJson draft={base} mode="light" edit={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Patch' }))
    expect(Object.keys(JSON.parse(box().value))).toEqual(['light', 'dark'])
  })

  it('shows a draft that changed elsewhere and clears problems', () => {
    const { rerender } = render(<RawJson draft={base} mode="light" edit={vi.fn()} />)
    fireEvent.change(box(), { target: { value: '{' } })
    expect(screen.getByRole('alert')).toBeTruthy()
    rerender(
      <RawJson
        draft={setValue(base, 'light', ['mui', 'spacing'], 4)}
        mode="light"
        edit={vi.fn()}
      />,
    )
    expect(box().value).toContain('"spacing": 4')
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
