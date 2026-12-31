import { describe, expect, it } from 'vitest'
import React from 'react'
import { render, screen } from '@testing-library/react'

import { ListPageTemplate } from './ListPageTemplate'

describe('ListPageTemplate', () => {
  it('renders header, filters and table in order', () => {
    const { container } = render(
      <ListPageTemplate header={<h1>H</h1>} filters={<div>F</div>}>
        <div>T</div>
      </ListPageTemplate>,
    )
    expect(container.textContent).toBe('HFT')
  })

  it('leaves out the filters slot when absent', () => {
    const { container } = render(
      <ListPageTemplate header={<h1>H</h1>}>
        <div>T</div>
      </ListPageTemplate>,
    )
    expect(container.querySelector('[data-slot="filters"]')).toBeNull()
    expect(screen.getByText('T')).toBeTruthy()
  })
})
