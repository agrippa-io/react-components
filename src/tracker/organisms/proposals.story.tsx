import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildProposalCompareProps,
  buildProposalOption,
  buildProposalReportProps,
} from '../fixtures'
import { ProposalCompare } from './ProposalCompare'
import { ProposalReport } from './ProposalReport'

// The proposal organisms in the Epic Tracker's own theme (design-system-tracker-1 4.7).
// They carry no visual tag until their baselines are captured (`yarn test:visual:update`, needs Docker).
const meta: Meta = {
  title: 'Tracker/Organisms/Proposals',
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'],
}
export default meta

const wide = (children: React.ReactNode) => <div style={{ maxWidth: 1000 }}>{children}</div>

export const Report: StoryObj = {
  render: () => wide(<ProposalReport {...buildProposalReportProps({}, 1)} />),
}

export const CompareNone: StoryObj = {
  render: () =>
    wide(<ProposalCompare {...buildProposalCompareProps({ otherId: '', diff: null }, 1)} />),
}

export const CompareChosen: StoryObj = {
  render: () => wide(<ProposalCompare {...buildProposalCompareProps({}, 1)} />),
}

export const CompareLoading: StoryObj = {
  render: () =>
    wide(<ProposalCompare {...buildProposalCompareProps({ diff: null, loading: true }, 1)} />),
}

export const CompareError: StoryObj = {
  render: () =>
    wide(
      <ProposalCompare {...buildProposalCompareProps({ diff: null, error: 'fetch failed' }, 1)} />,
    ),
}

export const CompareNoOtherProposal: StoryObj = {
  render: () =>
    wide(
      <ProposalCompare
        {...buildProposalCompareProps(
          { proposals: [buildProposalOption({ status: 'failed' }, 1)] },
          1,
        )}
      />,
    ),
}
