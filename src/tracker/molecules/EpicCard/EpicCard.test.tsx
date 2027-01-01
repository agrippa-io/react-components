import React from 'react'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { buildEpicCardItem } from '../../fixtures'
import { renderThemed } from '../renderThemed'
import { EpicCard } from './EpicCard'

// The markdown renderer is lazy and has its own tests: keep its late import out of these.
vi.mock('../../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))

describe('EpicCard', () => {
  it('shows title, key, status, progress and links to the report', () => {
    renderThemed(
      <EpicCard
        epic={buildEpicCardItem({ description: 'Has **bold**', slices: { total: 4, done: 1 } })}
      />,
    )
    const link = screen.getByRole('link', { name: 'Open the Demo epic 1 report' })
    expect(link.getAttribute('href')).toMatch(/^\/epics\//)
    expect(screen.getByText('1 of 4 slices done')).toBeTruthy()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('25')
    expect(screen.getByText('Has **bold**')).toBeTruthy()
    expect(screen.getByRole('article')).toBeTruthy()
  })

  it('says so when there is no description and no slices', () => {
    renderThemed(
      <EpicCard
        epic={buildEpicCardItem({ description: null, slices: { total: 0, done: 0 } })}
        className="x"
      />,
    )
    expect(screen.getByText('No description.')).toBeTruthy()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0')
  })
})
