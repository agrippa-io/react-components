import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('google-map-react', () => ({
  default: ({
    children,
    bootstrapURLKeys,
  }: {
    children: React.ReactNode
    bootstrapURLKeys: { key: string }
  }) => (
    <div data-testid="map" data-key={bootstrapURLKeys.key}>
      {children}
    </div>
  ),
}))

import { MapGoogle } from './MapGoogle'
import { MapGoogleConfigTable } from './components/MapGoogleConfigTable'

describe('MapGoogle', () => {
  it('draws the map with the api key and a marker, and no config table by default', () => {
    render(<MapGoogle config={{ apiKey: 'k1' }} debug={false} />)

    expect(screen.getByTestId('map')).toHaveAttribute('data-key', 'k1')
    expect(screen.getByText(/My Marker \(lat: 59.955413, lng: 30.337844\)/)).toBeInTheDocument()
    expect(screen.queryByRole('grid')).toBeNull()
  })

  it('shows the config table in debug', () => {
    render(<MapGoogle config={{ apiKey: 'k1' }} debug />)

    expect(screen.getByRole('grid')).toBeInTheDocument()
  })

  it('defaults debug off', () => {
    const { container } = render(
      <MapGoogleConfigTable config={{ apiKey: 'k' }} debug={undefined as never} />,
    )

    expect(container).toBeEmptyDOMElement()
  })
})
