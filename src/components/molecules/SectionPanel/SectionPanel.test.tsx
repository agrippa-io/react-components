import React from 'react'
import { render, screen } from '@testing-library/react'

import { SectionPanel } from './SectionPanel'

describe('SectionPanel', () => {
  it('renders the section variant as a labelled region with an aside', () => {
    render(
      <SectionPanel title="Steps" aside="3 of 4">
        body
      </SectionPanel>,
    )
    expect(screen.getByRole('region', { name: 'Steps' })).toHaveAttribute(
      'data-ui',
      'section-panel',
    )
    expect(screen.getByText('3 of 4')).toBeTruthy()
    expect(screen.getByText('body')).toBeTruthy()
  })

  it('omits the aside when unset', () => {
    render(<SectionPanel title="Steps">x</SectionPanel>)
    expect(screen.queryByText('3 of 4')).toBeNull()
  })

  it('renders the dashboard variant with title, subtitle and actions', () => {
    render(
      <SectionPanel variant="dashboard" title="Apps" subtitle="Yours" aside={<button>Org</button>}>
        content
      </SectionPanel>,
    )
    expect(screen.getByRole('heading', { name: 'Apps' })).toBeTruthy()
    expect(screen.getByText('Yours')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Org' })).toBeTruthy()
    expect(screen.getByText('content')).toBeTruthy()
  })

  it('renders only the content when the dashboard variant has no title, and merges sx', () => {
    const { container } = render(
      <SectionPanel variant="dashboard" sx={[{ mt: 1 }]}>
        only
      </SectionPanel>,
    )
    expect(screen.queryByRole('heading')).toBeNull()
    expect(container.firstChild).toHaveTextContent('only')
  })

  it('dashboard variant without subtitle or aside', () => {
    render(<SectionPanel variant="dashboard" title="T" sx={{ mt: 1 }} />)
    expect(screen.getByRole('heading', { name: 'T' })).toBeTruthy()
  })

  it('renders the section variant without a title as an unlabelled region', () => {
    const { container } = render(<SectionPanel sx={[{ mt: 1 }]}>x</SectionPanel>)
    expect(container.querySelector('section')).not.toHaveAttribute('aria-labelledby')
  })
})
