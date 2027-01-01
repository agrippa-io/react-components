import React from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { renderTracker } from '../../molecules/shared/renderTracker'
import { SettingsDrawer } from './SettingsDrawer'

describe('SettingsDrawer', () => {
  it('titled, links to the tracker-wide settings, and closes from the button or the link', async () => {
    const onClose = vi.fn()
    renderTracker(
      <SettingsDrawer open onClose={onClose} title="Slice 01 of e-1" globalSettingsHref="/settings">
        <p>rows</p>
      </SettingsDrawer>,
    )
    expect(screen.getByRole('heading', { name: 'Slice 01 of e-1' })).toBeInTheDocument()
    expect(screen.getByText('rows')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'tracker-wide settings' })).toHaveAttribute(
      'href',
      '/settings',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Close settings' }))
    await userEvent.click(screen.getByRole('link', { name: 'tracker-wide settings' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('names the tracker-wide settings without a link when no href is given', () => {
    renderTracker(
      <SettingsDrawer open onClose={() => undefined} title="Epic e-1">
        <p>rows</p>
      </SettingsDrawer>,
    )
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText(/tracker-wide settings/)).toBeInTheDocument()
  })

  it('renders nothing while closed', () => {
    renderTracker(
      <SettingsDrawer open={false} onClose={() => undefined} title="Epic e-1">
        <p>rows</p>
      </SettingsDrawer>,
    )
    expect(screen.queryByText('rows')).toBeNull()
  })
})
