import React from 'react'
import { render, screen } from '@testing-library/react'

import { renderTracker } from '../../molecules/shared/renderTracker'
import { LiveIndicator } from './LiveIndicator'

describe('LiveIndicator', () => {
  it.each([
    ['connecting', 'Connecting…'],
    ['live', 'Live'],
    ['offline', 'Reconnecting…'],
  ] as const)('%s says %s', (state, text) => {
    renderTracker(<LiveIndicator state={state} />)
    expect(screen.getByRole('status')).toHaveTextContent(text)
    expect(screen.getByRole('status')).not.toHaveTextContent('updated')
  })

  it('shows when the epic last changed', () => {
    renderTracker(<LiveIndicator state="live" updatedAt="2026-11-21T15:04:00Z" />)
    expect(screen.getByRole('status')).toHaveTextContent(/Live · updated .*2026/)
  })

  it('falls back to the palette when the theme has no tokens', () => {
    for (const state of ['live', 'offline'] as const) {
      const { unmount } = render(<LiveIndicator state={state} />)
      expect(screen.getByRole('status')).toBeInTheDocument()
      unmount()
    }
  })
})
