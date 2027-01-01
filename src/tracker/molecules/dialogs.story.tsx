import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildCredentialDialogProps,
  buildEpicPriorityItem,
  buildStageRefListItem,
  buildStepRefListItem,
  buildStepUpDialogProps,
} from '../fixtures'
import { CredentialDialog } from './CredentialDialog'
import { EpicPriorityList } from './EpicPriorityList'
import { StageRefList } from './StageRefList'
import { StepRefList } from './StepRefList'
import { StepUpDialog } from './StepUpDialog'

// Dialogs and lists in the Epic Tracker's own theme (design-system-tracker-1 3.6).
const meta: Meta = {
  title: 'Tracker/Molecules/Dialogs and lists',
  globals: { theme: 'epic-tracker' },
}
export default meta

export const Credential: StoryObj = {
  render: () => <CredentialDialog {...buildCredentialDialogProps({}, 1)} />,
}

export const StepUp: StoryObj = {
  render: () => <StepUpDialog {...buildStepUpDialogProps({ open: true }, 1)} />,
}

export const PriorityList: StoryObj = {
  render: () => (
    <EpicPriorityList
      entries={buildEpicPriorityItem.list(3)}
      layout={undefined}
      onReorder={() => undefined}
    />
  ),
}

export const StepRefs: StoryObj = {
  render: () => <StepRefList label="Depends on" steps={buildStepRefListItem.list(3)} />,
}

export const StageRefs: StoryObj = {
  render: () => <StageRefList label="Stages" stages={buildStageRefListItem.list(3)} />,
}
