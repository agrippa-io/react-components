import React from 'react'
import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { CredentialDialog } from './CredentialDialog'
import { renderTracker } from '../shared/renderTracker'
import { buildCredentialDialogProps } from '../../fixtures/groupC'

const props = (over = {}) =>
  buildCredentialDialogProps({ onSave: vi.fn(), onCancel: vi.fn(), ...over })

describe('CredentialDialog', () => {
  it('connects a first credential: Save waits for a value, then sends it without a label', async () => {
    const p = props()
    renderTracker(<CredentialDialog {...p} />)
    expect(
      screen.getByRole('dialog', { name: /Connect your Provider 1 credential/ }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    await userEvent.type(screen.getByLabelText(/Provider 1 token/), 'secret')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(p.onSave).toHaveBeenCalledWith({ value: 'secret' })
  })

  it('replaces one: keeps an unchanged label out of the body, sends a changed or cleared one', async () => {
    const p = props({ current: { label: 'work' } })
    renderTracker(<CredentialDialog {...p} />)
    expect(
      screen.getByRole('dialog', { name: /Replace your Provider 1 credential/ }),
    ).toBeInTheDocument()
    const token = screen.getByLabelText(/Provider 1 token/)
    await userEvent.type(token, 'v1')
    fireEvent.submit(token.closest('form')!)
    expect(p.onSave).toHaveBeenLastCalledWith({ value: 'v1' })
    await userEvent.type(screen.getByLabelText('Label (optional)'), ' 2')
    fireEvent.submit(token.closest('form')!)
    expect(p.onSave).toHaveBeenLastCalledWith({ value: 'v1', label: 'work 2' })
    await userEvent.clear(screen.getByLabelText('Label (optional)'))
    fireEvent.submit(token.closest('form')!)
    expect(p.onSave).toHaveBeenLastCalledWith({ value: 'v1', label: null })
  })

  it('shows why a save failed, and cancels', async () => {
    const p = props({ error: 'forbidden' })
    renderTracker(<CredentialDialog {...p} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save: forbidden')
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(p.onCancel).toHaveBeenCalledTimes(1)
  })

  it('while saving, the fields and buttons are off and Escape does not close it', async () => {
    const p = props({ pending: true })
    renderTracker(<CredentialDialog {...p} />)
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(screen.getByLabelText(/Provider 1 token/)).toBeDisabled()
    await userEvent.keyboard('{Escape}')
    expect(p.onCancel).not.toHaveBeenCalled()
  })

  it('Escape cancels when idle', async () => {
    const p = props()
    renderTracker(<CredentialDialog {...p} />)
    await userEvent.keyboard('{Escape}')
    expect(p.onCancel).toHaveBeenCalledTimes(1)
  })
})
