import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Breadcrumbs } from './Breadcrumbs'

describe('Breadcrumbs', () => {
  it('links ancestors and marks the last item as the current page', () => {
    const onClick = vi.fn()
    render(
      <Breadcrumbs
        ui="bc"
        items={[
          { label: 'Home', href: '/' },
          { label: 'Epics', onClick },
          { label: 'Plain' },
          { label: 'Detail', href: '/x' },
        ]}
      />,
    )
    expect(screen.getByText('Home').closest('a')?.getAttribute('href')).toBe('/')
    fireEvent.click(screen.getByText('Epics'))
    expect(onClick).toHaveBeenCalled()
    expect(screen.getByText('Plain').closest('a')).toBeNull()
    const last = screen.getByText('Detail')
    expect(last.closest('a')).toBeNull()
    expect(last.getAttribute('aria-current')).toBe('page')
    expect(document.querySelector('[data-ui="bc"]')).not.toBeNull()
  })
})
