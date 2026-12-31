import React from 'react'
import { render, screen } from '@testing-library/react'

import { StatTile } from './StatTile'

describe('StatTile', () => {
  it('renders label, value and detail', () => {
    render(<StatTile label="Open" value="12" detail="on 3 instances" />)
    expect(screen.getByText('Open')).toBeTruthy()
    expect(screen.getByText('12')).toBeTruthy()
    expect(screen.getByText('on 3 instances')).toBeTruthy()
  })

  it('omits the detail', () => {
    render(<StatTile label="Open" value="12" />)
    expect(screen.queryByText('on 3 instances')).toBeNull()
  })
})
