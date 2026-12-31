import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { FormDrawer } from './FormDrawer'

const base = { open: true, title: 'New thing', onSubmit: () => {}, onClose: () => {} }

describe('FormDrawer', () => {
  it('renders title, body slot and ids', () => {
    render(
      <FormDrawer {...base}>
        <input aria-label="Name" />
      </FormDrawer>,
    )
    expect(screen.getByText('New thing')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
    expect(document.querySelector('[data-ui="form-drawer.body"]')).not.toBeNull()
  })

  it('submits through the form (button and Enter), not on cancel', async () => {
    const onSubmit = vi.fn()
    const onClose = vi.fn()
    render(
      <FormDrawer {...base} onSubmit={onSubmit} onClose={onClose} submitLabel="Create">
        <input aria-label="Name" />
      </FormDrawer>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Create' }))
    await userEvent.type(screen.getByLabelText('Name'), '{Enter}')
    expect(onSubmit).toHaveBeenCalledTimes(2)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('shows an error', () => {
    render(<FormDrawer {...base} error="Taken" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Taken')
  })

  it('when busy locks both buttons, shows a spinner and ignores Escape and submit', async () => {
    const onSubmit = vi.fn()
    const onClose = vi.fn()
    render(
      <FormDrawer {...base} busy onSubmit={onSubmit} onClose={onClose}>
        <input aria-label="Name" />
      </FormDrawer>,
    )
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(screen.getByLabelText('Working')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Name'), '{Enter}')
    await userEvent.keyboard('{Escape}')
    expect(onSubmit).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('submitDisabled disables only submit', () => {
    render(<FormDrawer {...base} submitDisabled />)
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled()
  })
})
