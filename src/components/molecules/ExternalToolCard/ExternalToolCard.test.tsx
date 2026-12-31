import React from 'react'
import { render, screen } from '@testing-library/react'

import { ExternalToolCard } from './ExternalToolCard'

describe('ExternalToolCard', () => {
  it('links out in a new tab with the local-tool note', () => {
    render(<ExternalToolCard name="Grafana" url="http://localhost:3001" description="Dashboards" />)
    const link = screen.getByRole('link', { name: 'Open Grafana' })
    expect(link).toHaveAttribute('href', 'http://localhost:3001')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(screen.getByText('Opens a local tool')).toBeTruthy()
    expect(screen.getByText('Dashboards')).toBeTruthy()
    expect(screen.getByTestId('external-tool-card')).toBeTruthy()
  })

  it('renders nothing when the URL is unset', () => {
    const { container } = render(<ExternalToolCard name="Grafana" />)
    expect(container.firstChild).toBeNull()
  })

  it('takes a custom note', () => {
    render(<ExternalToolCard name="Tilt" url="http://localhost:10350" note="Needs tilt up" />)
    expect(screen.getByText('Needs tilt up')).toBeTruthy()
  })
})
