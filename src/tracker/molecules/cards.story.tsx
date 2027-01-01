import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildEpicCardItem,
  buildPhaseCardItem,
  buildProposalCardProps,
  buildRecommendationCardProps,
  buildTimeSaved,
} from '../fixtures'
import { EpicCard } from './EpicCard'
import { PhaseCard } from './PhaseCard'
import { ProposalCard } from './ProposalCard'
import { RecommendationCard } from './RecommendationCard'
import { TimeSavedCard } from './TimeSavedCard'

// The Epic Tracker's domain cards, in its own theme (design-system-tracker-1 3.6).
const meta: Meta = { title: 'Tracker/Molecules/Cards', globals: { theme: 'epic-tracker' } }
export default meta

const stack = (children: React.ReactNode) => (
  <div style={{ display: 'grid', gap: 16, maxWidth: 560 }}>{children}</div>
)

export const Epic: StoryObj = {
  render: () => stack(<EpicCard epic={buildEpicCardItem({}, 1)} />),
}

export const Phase: StoryObj = {
  render: () => stack(<PhaseCard rec={buildPhaseCardItem({}, 1)} />),
}

export const Proposal: StoryObj = {
  render: () => stack(<ProposalCard {...buildProposalCardProps({}, 1)} />),
}

export const Recommendation: StoryObj = {
  render: () => stack(<RecommendationCard {...buildRecommendationCardProps({}, 1)} />),
}

export const TimeSaved: StoryObj = {
  render: () => stack(<TimeSavedCard value={buildTimeSaved({}, 1)} where="in this epic" />),
}
