import React from 'react'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { renderTracker } from '../../molecules/shared/renderTracker'
import { buildCredential, buildCredentialsPanelProps } from '../../fixtures/groupC'
import type { CredentialsPanelProps } from '../../types/groupC'
import { CredentialsPanel } from './CredentialsPanel'

const props = (over: Partial<CredentialsPanelProps> = {}) =>
  buildCredentialsPanelProps({
    onSave: vi.fn().mockResolvedValue(undefined),
    onRemove: vi.fn().mockResolvedValue(undefined),
    ...over,
  })

describe('CredentialsPanel', () => {
  it('a row per provider: connected with its details, or not connected', () => {
    renderTracker(<CredentialsPanel {...props()} />)
    const one = screen.getByRole('row', { name: 'Provider 1' })
    expect(within(one).getByTestId('connection')).toHaveTextContent('connected · last 4 1001')
    expect(one).toHaveTextContent('work account · added')
    expect(one).toHaveTextContent('last used')
    expect(within(one).getByRole('button', { name: 'Replace Provider 1' })).toBeInTheDocument()
    const two = screen.getByRole('row', { name: 'Provider 2' })
    expect(within(two).getByTestId('connection')).toHaveTextContent('not connected')
    expect(within(two).getByRole('button', { name: 'Connect Provider 2' })).toBeInTheDocument()
    expect(within(two).queryByRole('button', { name: /Remove/ })).toBeNull()
  })

  it('connects: the dialog sends the value and closes', async () => {
    const p = props()
    renderTracker(<CredentialsPanel {...p} />)
    await userEvent.click(screen.getByRole('button', { name: 'Connect Provider 2' }))
    await userEvent.type(screen.getByLabelText(/Provider 2 token/), 'secret')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(p.onSave).toHaveBeenCalledWith('provider-2', { value: 'secret' })
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('a rejected save stays open with the message', async () => {
    renderTracker(
      <CredentialsPanel
        {...props({ onSave: vi.fn().mockRejectedValue(new Error('bad token')) })}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Connect Provider 2' }))
    await userEvent.type(screen.getByLabelText(/Provider 2 token/), 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText(/bad token/)).toBeInTheDocument()
  })

  it('removes after a confirmation; a failure shows above the table', async () => {
    const p = props()
    const { unmount } = renderTracker(<CredentialsPanel {...p} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove Provider 1' }))
    expect(
      screen.getByRole('dialog', { name: /Remove your Provider 1 credential\?/ }),
    ).toBeInTheDocument()
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove' }),
    )
    expect(p.onRemove).toHaveBeenCalledWith('provider-1')
    unmount()
    renderTracker(
      <CredentialsPanel {...props({ onRemove: vi.fn().mockRejectedValue(new Error('nope')) })} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Remove Provider 1' }))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove' }),
    )
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not remove the Provider 1 credential: nope',
    )
  })

  it('an unlabelled, replaced, unused credential reads as such; both dialogs cancel', async () => {
    const p = props({ credentials: buildCredential.list(2).slice(1) })
    renderTracker(<CredentialsPanel {...p} />)
    const row = screen.getByRole('row', { name: 'Provider 2' })
    expect(row).toHaveTextContent('replaced')
    expect(row).toHaveTextContent('not used yet')
    expect(row).not.toHaveTextContent('·  ·')
    await userEvent.click(screen.getByRole('button', { name: 'Replace Provider 2' }))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }),
    )
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await userEvent.click(screen.getByRole('button', { name: 'Remove Provider 2' }))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }),
    )
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(p.onRemove).not.toHaveBeenCalled()
  })

  it('Escape closes the remove dialog without removing', async () => {
    const p = props()
    renderTracker(<CredentialsPanel {...p} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove Provider 1' }))
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(p.onRemove).not.toHaveBeenCalled()
  })
})
