import React from 'react'
import { render, screen } from '@testing-library/react'

import { LinkList } from './LinkList'

describe('LinkList', () => {
  it('renders links with their state', () => {
    render(
      <LinkList
        links={[
          { label: 'PR 1', url: 'https://x.test/1', state: 'merged' },
          { label: 'Docs', url: 'https://x.test/d' },
        ]}
      />,
    )
    expect(screen.getByRole('link', { name: 'PR 1 (merged)' })).toHaveAttribute(
      'href',
      'https://x.test/1',
    )
    expect(screen.getByRole('link', { name: 'Docs' })).toBeTruthy()
  })

  it('renders nothing when empty', () => {
    const { container } = render(<LinkList links={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it('accepts sx as an object or an array', () => {
    const { container, rerender } = render(
      <LinkList links={[{ label: 'A', url: 'https://x.test' }]} sx={{ p: 1 }} />,
    )
    expect(container.firstChild).toBeTruthy()
    rerender(<LinkList links={[{ label: 'A', url: 'https://x.test' }]} sx={[{ p: 1 }]} />)
    expect(container.firstChild).toBeTruthy()
  })
})
