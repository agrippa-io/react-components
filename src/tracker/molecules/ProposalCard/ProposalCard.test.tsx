import React from 'react'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { buildProposalCardItem } from '../../fixtures'
import { renderThemed } from '../renderThemed'
import { ProposalCard, ProposalProgressBar } from './ProposalCard'

describe('ProposalCard', () => {
  it('shows the score, summary and counts of a finished proposal', () => {
    renderThemed(<ProposalCard proposal={buildProposalCardItem({})} />)
    expect(screen.getByLabelText('Score 72%')).toBeTruthy()
    expect(screen.getByText(/9 recommendations · 3 high priority/)).toBeTruthy()
    expect(screen.getByRole('link').getAttribute('href')).toMatch(/^\/proposals\//)
  })

  it('omits score and counts when there are none, and dates from creation without a finish', () => {
    renderThemed(
      <ProposalCard
        proposal={buildProposalCardItem({ score: null, recommendations: null, finishedAt: null })}
      />,
    )
    expect(screen.queryByLabelText(/Score/)).toBeNull()
    expect(screen.queryByText(/recommendations/)).toBeNull()
  })

  it('shows a progress bar while running', () => {
    renderThemed(
      <ProposalCard
        proposal={buildProposalCardItem({
          status: 'running',
          progress: { phase: 'scanning', done: 1, total: 4, current: null },
        })}
      />,
    )
    expect(screen.getByText('Generating…')).toBeTruthy()
    expect(screen.getByRole('article').getAttribute('aria-busy')).toBe('true')
    expect(screen.getByText(/^started/)).toBeTruthy()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toMatch(/^13%/)
  })

  it('shows the error of a failed one, or a default', () => {
    const { unmount } = renderThemed(
      <ProposalCard proposal={buildProposalCardItem({ status: 'failed', error: 'Boom' })} />,
    )
    expect(screen.getByText('Failed')).toBeTruthy()
    expect(screen.getByText('Boom')).toBeTruthy()
    unmount()
    renderThemed(
      <ProposalCard proposal={buildProposalCardItem({ status: 'failed', error: null })} />,
    )
    expect(screen.getByText('Generation failed.')).toBeTruthy()
  })
})

describe('ProposalProgressBar', () => {
  it('is indeterminate until there is a count', () => {
    renderThemed(<ProposalProgressBar progress={null} label="Generating" className="x" />)
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe(
      'Starting the audit…',
    )
  })
})
