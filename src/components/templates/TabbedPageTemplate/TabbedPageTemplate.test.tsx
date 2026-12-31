import { describe, expect, it, vi } from 'vitest'
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'

import { TabbedPageTemplate } from './TabbedPageTemplate'

const tabs = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
]

describe('TabbedPageTemplate', () => {
  it('renders the header, tabs and body', () => {
    render(
      <TabbedPageTemplate header={<h1>H</h1>} tabs={tabs} value="a" onChange={() => {}}>
        <div>Body</div>
      </TabbedPageTemplate>,
    )
    expect(screen.getByText('H')).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Alpha' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('Body')).toBeTruthy()
  })

  it('reports a tab change', () => {
    const onChange = vi.fn()
    render(
      <TabbedPageTemplate header={<h1>H</h1>} tabs={tabs} value="a" onChange={onChange}>
        <div>Body</div>
      </TabbedPageTemplate>,
    )
    fireEvent.click(screen.getByRole('tab', { name: 'Beta' }))
    expect(onChange).toHaveBeenCalledWith('b')
  })
})
