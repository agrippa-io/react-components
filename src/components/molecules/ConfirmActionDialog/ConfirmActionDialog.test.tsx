import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { ConfirmActionDialog } from './ConfirmActionDialog'

const base = {
  open: true,
  title: 'Finalize invoice',
  effect: 'Finalizing locks its line items.',
  confirmLabel: 'Finalize',
  onConfirm: () => {},
  onClose: () => {},
}

describe('ConfirmActionDialog', () => {
  it('states the effect as the description', () => {
    render(<ConfirmActionDialog {...base} />)
    expect(screen.getByRole('dialog', { name: 'Finalize invoice' })).toHaveAccessibleDescription(
      'Finalizing locks its line items.',
    )
  })

  it('enables confirm only on an exact typed match', async () => {
    const onConfirm = vi.fn()
    render(
      <ConfirmActionDialog
        {...base}
        onConfirm={onConfirm}
        typedConfirmation={{ value: 'INV-1', name: 'the number' }}
      />,
    )
    const field = screen.getByLabelText('Type the number “INV-1” to confirm')
    const confirm = screen.getByRole('button', { name: 'Finalize' })
    await userEvent.type(field, 'inv-1')
    expect(confirm).toBeDisabled()
    await userEvent.clear(field)
    await userEvent.type(field, 'INV-1')
    await userEvent.click(confirm)
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('labels the field with just the value when no name is given', () => {
    render(<ConfirmActionDialog {...base} typedConfirmation={{ value: 'X' }} />)
    expect(screen.getByLabelText('Type “X” to confirm')).toBeInTheDocument()
  })

  it('shows an error', () => {
    render(<ConfirmActionDialog {...base} error="Nope" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Nope')
  })

  it('is busy: buttons locked, Escape ignored', async () => {
    const onClose = vi.fn()
    render(<ConfirmActionDialog {...base} loading onClose={onClose} />)
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(screen.getByLabelText('Working')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('cancels and closes on Escape when idle', async () => {
    const onClose = vi.fn()
    render(<ConfirmActionDialog {...base} onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('shows an error under the typed field', () => {
    render(<ConfirmActionDialog {...base} typedConfirmation={{ value: 'X' }} error="Nope" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Nope')
  })
})
