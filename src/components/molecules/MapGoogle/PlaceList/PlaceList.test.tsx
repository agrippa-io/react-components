import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { PlaceList } from './PlaceList'
import { PlaceListItemDetailed } from './components/PlaceListItemDetailed'
import { PlaceListItemSimple } from './components/PlaceListItemSimple'

const place = {
  id: 'p1',
  businessName: 'Corner Cafe',
  city: 'Austin',
  region: 'TX',
  country: 'US',
} as never

describe('PlaceListItemSimple', () => {
  it('shows the business name and forwards the place with the click', () => {
    const onClick = vi.fn()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    render(<PlaceListItemSimple place={place} onClick={onClick} />)

    fireEvent.click(screen.getByText('Corner Cafe'))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClick.mock.calls[0][0].target.value).toBe(place)
  })

  it('falls back to a name and a no-op click', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    render(<PlaceListItemSimple place={{} as never} />)

    fireEvent.click(screen.getByText('No Name'))
  })
})

describe('PlaceListItemDetailed', () => {
  it('shows the name and the non-empty city, region and country', () => {
    const onClick = vi.fn()
    render(<PlaceListItemDetailed place={place} onClick={onClick} />)

    expect(screen.getByText('Austin, TX, US')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Corner Cafe'))
    expect(onClick.mock.calls[0][0].target.value).toBe(place)
  })

  it('skips empty fields, falls back to a name and a no-op click', () => {
    render(<PlaceListItemDetailed place={{ city: 'Austin' } as never} />)

    expect(screen.getByText('No Business')).toBeInTheDocument()
    expect(screen.getByText('Austin')).toBeInTheDocument()
    fireEvent.click(screen.getByText('No Business'))
  })
})

describe('PlaceList', () => {
  it('lists each place with the simple item by default', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    render(<PlaceList places={[place, { id: 'p2', businessName: 'Bar' } as never]} />)

    expect(screen.getByText('Corner Cafe')).toBeInTheDocument()
    expect(screen.getByText('Bar')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Bar'))
  })

  it('uses the given item component and click handler', () => {
    const onClick = vi.fn()
    render(
      <PlaceList places={[place]} ListItemComponent={PlaceListItemDetailed} onClick={onClick} />,
    )

    fireEvent.click(screen.getByText('Corner Cafe'))

    expect(onClick).toHaveBeenCalled()
  })
})
