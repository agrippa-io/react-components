import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NewThemeDialog } from './NewThemeDialog'

const setup = (initialBase?: string) => {
  const onStart = vi.fn()
  const onCancel = vi.fn()
  render(
    <NewThemeDialog
      bases={['agrippa', 'dev-portal']}
      initialBase={initialBase}
      existingIds={['agrippa', 'dev-portal']}
      resolveMode={(b, m) => ({ mui: { palette: { mode: m } } })}
      onStart={onStart}
      onCancel={onCancel}
    />,
  )
  return { onStart, onCancel }
}
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
const start = () => screen.getByRole('button', { name: 'Start' }) as HTMLButtonElement

describe('NewThemeDialog', () => {
  it('cannot start until there is a name and a free id, and suggests the id from the name', () => {
    const { onStart } = setup()
    expect(start().disabled).toBe(true)
    type('Name', 'Ocean Blue')
    expect((screen.getByLabelText('Id') as HTMLInputElement).value).toBe('ocean-blue')
    expect(start().disabled).toBe(false)
    fireEvent.click(start())
    expect(onStart).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'ocean-blue', base: 'agrippa' }),
    )
  })
  it('names a taken id and stops following the name once the id is edited', () => {
    setup('dev-portal')
    type('Id', 'agrippa')
    type('Name', 'Other')
    expect((screen.getByLabelText('Id') as HTMLInputElement).value).toBe('agrippa')
    expect(screen.getByRole('alert').textContent).toMatch(/already/)
    expect(start().disabled).toBe(true)
  })
  it('starts a full copy of the chosen base', () => {
    const { onStart } = setup()
    type('New from', 'dev-portal')
    type('Name', 'Copy')
    fireEvent.click(screen.getByLabelText('Full copy'))
    fireEvent.click(start())
    expect(onStart.mock.calls[0][0].patch.dark.mui).toEqual({ palette: { mode: 'dark' } })
    fireEvent.click(screen.getByLabelText(/Extend the base/))
  })
  it('does not start on submit while invalid, and cancels', () => {
    const { onStart, onCancel } = setup()
    fireEvent.submit(screen.getByRole('dialog'))
    expect(onStart).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalled()
  })
})
