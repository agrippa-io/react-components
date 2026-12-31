import React from 'react'
import { render, screen } from '@testing-library/react'

import { Card } from './Card'

describe('Card', () => {
  it('renders title, description, body and actions', () => {
    render(
      <Card title="T" description="D" actions={<button>Go</button>} testId="x">
        body
      </Card>,
    )
    expect(screen.getByText('T')).toBeTruthy()
    expect(screen.getByText('D')).toBeTruthy()
    expect(screen.getByText('body')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Go' })).toBeTruthy()
    expect(screen.getByTestId('x')).toHaveAttribute('data-ui', 'card')
  })

  it('renders only the body when nothing else is set', () => {
    render(<Card variant="elevation">only</Card>)
    expect(screen.getByText('only')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
