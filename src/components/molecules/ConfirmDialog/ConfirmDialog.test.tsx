import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { ConfirmDialog } from './ConfirmDialog'

const base = {
  open: true,
  title: 'Delete',
  description: 'Sure?',
  onConfirm: () => {},
  onClose: () => {},
}

describe('ConfirmDialog', () => {
  it('shows title, message and ids', () => {
    render(<ConfirmDialog {...base} />)
    expect(screen.getByRole('dialog', { name: 'Delete' })).toBeInTheDocument()
    expect(document.querySelector('[data-ui="confirm-dialog.message"]')).toHaveTextContent('Sure?')
    expect(document.querySelector('[data-ui="confirm-dialog"]')).not.toBeNull()
  })

  it('confirms and cancels', async () => {
    const onConfirm = vi.fn()
    const onClose = vi.fn()
    render(<ConfirmDialog {...base} onConfirm={onConfirm} onClose={onClose} confirmLabel="Go" />)
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('needs the typed text, and clears it when reopened', async () => {
    const props = { ...base, confirmationText: 'abc', confirmLabel: 'Go' }
    const { rerender } = render(<ConfirmDialog {...props} />)
    const go = screen.getByRole('button', { name: 'Go' })
    expect(go).toBeDisabled()
    await userEvent.type(screen.getByRole('textbox'), 'abc')
    expect(go).toBeEnabled()
    rerender(<ConfirmDialog {...props} open={false} />)
    rerender(<ConfirmDialog {...props} open />)
    expect(screen.getByRole('textbox')).toHaveValue('')
  })

  it('locks while loading', async () => {
    const onClose = vi.fn()
    render(<ConfirmDialog {...base} loading onClose={onClose} />)
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    await userEvent.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes on Escape when idle', async () => {
    const onClose = vi.fn()
    render(<ConfirmDialog {...base} onClose={onClose} />)
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders without a description', () => {
    render(<ConfirmDialog {...base} description={undefined} />)
    expect(document.querySelector('[data-ui="confirm-dialog.message"]')).toBeNull()
  })
})
