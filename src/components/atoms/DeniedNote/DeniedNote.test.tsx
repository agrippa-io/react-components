import React from 'react'
import { render, screen } from '@testing-library/react'

import { DeniedNote } from './DeniedNote'

describe('DeniedNote', () => {
  it('shows the reason as a note', () => {
    render(<DeniedNote reason="You need the runs:write capability" className="x" />)
    expect(screen.getByRole('note')).toHaveTextContent('You need the runs:write capability')
    expect(screen.getByTestId('denied-note')).toHaveClass('x')
  })

  it.each([null, undefined, ''])('renders nothing for %p', (reason) => {
    const { container } = render(<DeniedNote reason={reason} />)
    expect(container).toBeEmptyDOMElement()
  })
})
