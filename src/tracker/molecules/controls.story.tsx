import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildAccountControlsProps,
  buildEpicFilterModel,
  buildEstimateControls,
  buildRunControlsProps,
  buildRunFiltersProps,
  buildSessionActionsProps,
  buildSessionControlsProps,
  buildSettingRowProps,
} from '../fixtures'
import { AccountControls } from './AccountControls'
import { EpicFilters } from './EpicFilters'
import { EpicPlayButton } from './EpicPlayButton'
import { EstimateControls } from './EstimateControls'
import { RunControls } from './RunControls'
import { RunFilters } from './RunFilters'
import { SessionActions } from './SessionActions'
import { SessionControls } from './SessionControls'
import { SettingRow } from './SettingRow'

// The Epic Tracker's control molecules, in its own theme (design-system-tracker-1 3.6).
const meta: Meta = { title: 'Tracker/Molecules/Controls', globals: { theme: 'epic-tracker' } }
export default meta

const noop = () => undefined
const row = (children: React.ReactNode) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>{children}</div>
)

export const Account: StoryObj = {
  render: () => row(<AccountControls {...buildAccountControlsProps({}, 1)} />),
}

export const EpicFilter: StoryObj = {
  render: () => (
    <EpicFilters epics={[]} value={buildEpicFilterModel({}, 1)} onChange={noop} shown={0} />
  ),
}

export const RunFilter: StoryObj = {
  render: () => <RunFilters {...buildRunFiltersProps({}, 1)} />,
}

export const PlayButton: StoryObj = {
  render: () =>
    row(
      <>
        <EpicPlayButton action="start" onClick={noop} />
        <EpicPlayButton action="stop" onClick={noop} />
        <EpicPlayButton action="resume" onClick={noop} />
        <EpicPlayButton
          action="start"
          onClick={noop}
          deniedReason="You may not operate this epic"
        />
      </>,
    ),
}

export const Estimate: StoryObj = {
  render: () => <EstimateControls {...buildEstimateControls({}, 1)} />,
}

export const Run: StoryObj = {
  render: () => <RunControls {...buildRunControlsProps({}, 1)} />,
}

export const Session: StoryObj = {
  render: () => row(<SessionActions {...buildSessionActionsProps({}, 1)} />),
}

export const SessionsBar: StoryObj = {
  render: () => <SessionControls {...buildSessionControlsProps({}, 1)} />,
}

export const Setting: StoryObj = {
  render: () => <SettingRow {...buildSettingRowProps({}, 1)} />,
}
