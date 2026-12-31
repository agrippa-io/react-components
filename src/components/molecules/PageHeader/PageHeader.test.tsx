import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PageHeader } from './PageHeader'

describe('PageHeader', () => {
  it('renders the title as the one h1 with eyebrow, status, description and actions', () => {
    render(
      <PageHeader
        title="Tracker"
        eyebrow="Epic report"
        status={<span>Running</span>}
        description="All steps"
        actions={<button>Refresh</button>}
      />,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Tracker' })).toBeTruthy()
    expect(screen.getByText('Epic report')).toBeTruthy()
    expect(screen.getByText('Running')).toBeTruthy()
    expect(screen.getByText('All steps')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeTruthy()
    expect(screen.queryByRole('img', { name: 'Live' })).toBeNull()
    expect(document.querySelector('[data-ui="page-header"]')).not.toBeNull()
  })

  it('shows breadcrumbs instead of the eyebrow', () => {
    render(
      <PageHeader
        title="T"
        eyebrow="Eyebrow"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'T' }]}
      />,
    )
    expect(screen.queryByText('Eyebrow')).toBeNull()
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeTruthy()
  })

  it('shows a live or still indicator', () => {
    const { rerender } = render(<PageHeader title="T" live />)
    expect(screen.getByRole('img', { name: 'Live' }).getAttribute('data-status')).toBe('live')
    rerender(<PageHeader title="T" live={false} liveLabel="Paused" />)
    expect(screen.getByRole('img', { name: 'Paused' }).getAttribute('data-status')).toBe('idle')
  })
})
