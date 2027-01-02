import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildActiveRunsProps,
  buildEpicCardItem,
  buildEpicUserActionsSummary,
  buildFollowUpItem,
  buildRunRow,
  buildSliceItemNode,
  buildStageGroups,
  buildUserActionGroup,
} from '../fixtures'
import { ActiveRuns } from './ActiveRuns'
import { EpicList } from './EpicList'
import { EpicUserActions } from './EpicUserActions'
import { SliceItemsTable } from './SliceItemsTable'
import { StagesCard } from './StagesCard'

// The epic page's panels, in the Epic Tracker's own theme (design-system-tracker-1 4.1).
const meta: Meta = { title: 'Tracker/Organisms/Epic', globals: { theme: 'epic-tracker' } }
export default meta

const frame = (children: React.ReactNode) => <div style={{ maxWidth: 960 }}>{children}</div>

export const List: StoryObj = {
  render: () =>
    frame(
      <EpicList
        epics={[
          buildEpicCardItem({ status: 'in_progress' }, 1),
          buildEpicCardItem({ status: 'blocked' }, 2),
          buildEpicCardItem({ status: 'done' }, 3),
        ]}
      />,
    ),
}

export const ListEmpty: StoryObj = { render: () => frame(<EpicList epics={[]} />) }

export const Stages: StoryObj = {
  render: () =>
    frame(
      <StagesCard
        epicKey="demo-1"
        groups={buildStageGroups()}
        followUps={[
          buildFollowUpItem({ itemKey: '1.1' }, 1),
          buildFollowUpItem({ itemKey: null, text: 'On the epic itself' }, 2),
          buildFollowUpItem({ status: 'done' }, 3),
        ]}
      />,
    ),
}

export const StagesEmpty: StoryObj = {
  render: () =>
    frame(
      <StagesCard
        epicKey="demo-1"
        groups={{ blocked: [], active: [], idle: [], followUp: [], completed: [] }}
        followUps={[]}
      />,
    ),
}

export const Items: StoryObj = {
  render: () =>
    frame(
      <SliceItemsTable
        label="Stage 01 items"
        epicKey="demo-1"
        items={[
          buildSliceItemNode({ key: '1.1' }, 1),
          buildSliceItemNode(
            {
              key: '1.2',
              status: 'in_progress',
              children: [buildSliceItemNode({ key: '1.2.1' }, 3)],
            },
            2,
          ),
        ]}
      />,
    ),
}

export const ItemsEmpty: StoryObj = {
  render: () => frame(<SliceItemsTable label="Stage 01 items" items={[]} />),
}

export const UserActions: StoryObj = {
  render: () =>
    frame(
      <EpicUserActions
        summary={buildEpicUserActionsSummary()}
        groups={[buildUserActionGroup({}, 1), buildUserActionGroup({}, 2)]}
      />,
    ),
}

export const UserActionsLoadingFailed: StoryObj = {
  render: () =>
    frame(
      <EpicUserActions
        summary={buildEpicUserActionsSummary()}
        groups={[]}
        loading
        error="stage service is down"
      />,
    ),
}

export const Active: StoryObj = {
  render: () => frame(<ActiveRuns {...buildActiveRunsProps()} />),
}

export const ActiveOne: StoryObj = {
  render: () =>
    frame(
      <ActiveRuns
        {...buildActiveRunsProps({ runs: [buildRunRow({ epics: ['design-system-tracker-1'] })] })}
      />,
    ),
}
