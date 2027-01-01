import React from 'react'
import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { buildRecommendation } from '../../fixtures'
import { renderThemed } from '../renderThemed'
import { RecommendationCard } from './RecommendationCard'

describe('RecommendationCard', () => {
  it('shows priority, category, steps and a preview of the repos that expands', () => {
    renderThemed(<RecommendationCard rec={buildRecommendation({}, 1)} />)
    expect(screen.getByText('High priority')).toBeTruthy()
    expect(screen.getByText('Testing · Coverage')).toBeTruthy()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.queryByText('repo-7')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Show all 8' }))
    expect(screen.getByText('repo-8')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Show fewer' }))
    expect(screen.queryByText('repo-8')).toBeNull()
  })

  it('has no toggle for a short list of repos', () => {
    renderThemed(
      <RecommendationCard rec={buildRecommendation({ repos: ['a'] }, 3)} className="x" />,
    )
    expect(screen.getByText('Low priority')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
