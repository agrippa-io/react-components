import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildContributionGraphProps,
  buildContributionDay,
  buildEstimateAssumptions,
  buildEstimateChartStage,
  buildEstimateChartStep,
  buildEstimateControls,
  buildEstimateSummary,
  buildPhasePlan,
  buildPlayAllButtonProps,
  buildPlayAllDialogProps,
  buildPlayAllRow,
  buildWorkGraphActivity,
  buildWorkGraphProps,
} from '../fixtures'
import { ContributionGraph } from './ContributionGraph'
import { EstimateChart } from './EstimateChart'
import { EstimateSummary } from './EstimateSummary'
import { PhasePlan } from './PhasePlan'
import { PlayAllButton, PlayAllDialog } from './PlayAllDialog'
import { WorkGraph } from './WorkGraph'

// The dashboard organisms in the Epic Tracker's own theme (design-system-tracker-1 4.7).
// They carry no visual tag until their baselines are captured (`yarn test:visual:update`, needs Docker).
const meta: Meta = {
  title: 'Tracker/Organisms/Dashboard',
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'],
}
export default meta

const wide = (children: React.ReactNode) => <div style={{ maxWidth: 900 }}>{children}</div>

// Fixed times, so the chart is the same on every run.
const T = (h: number) => new Date(Date.UTC(2026, 10, 2, h)).toISOString()
const chartStages = [
  buildEstimateChartStage(
    {
      key: '01',
      title: 'Foundations',
      startedAt: T(8),
      finishedAt: T(16),
      estimateMinutes: 480,
      steps: [
        buildEstimateChartStep({
          key: '1.1',
          startedAt: T(8),
          finishedAt: T(11),
          estimateMinutes: 120,
        }),
        buildEstimateChartStep({
          key: '1.2',
          startedAt: T(11),
          finishedAt: T(16),
          estimateMinutes: 240,
        }),
      ],
    },
    1,
  ),
  buildEstimateChartStage(
    {
      key: '02',
      title: 'Panels',
      status: 'in_progress',
      startedAt: T(16),
      finishedAt: null,
      estimateMinutes: 300,
      steps: [
        buildEstimateChartStep({
          key: '2.1',
          startedAt: T(16),
          finishedAt: T(20),
          estimateMinutes: 180,
        }),
        buildEstimateChartStep({
          key: '2.2',
          status: 'in_progress',
          startedAt: T(20),
          finishedAt: null,
          estimateMinutes: null,
        }),
      ],
    },
    2,
  ),
]

export const Contributions: StoryObj = {
  render: () =>
    wide(<ContributionGraph {...buildContributionGraphProps({ today: '2026-01-15' }, 1)} />),
}

export const ContributionsLoading: StoryObj = {
  render: () =>
    wide(
      <ContributionGraph
        {...buildContributionGraphProps({ loading: true, days: buildContributionDay.list(3) }, 1)}
      />,
    ),
}

export const Estimate: StoryObj = {
  render: () =>
    wide(
      <EstimateSummary
        summary={buildEstimateSummary({}, 1)}
        assumptions={buildEstimateAssumptions({}, 1)}
        controls={buildEstimateControls({}, 1)}
      />,
    ),
}

export const EstimateChartEpic: StoryObj = {
  render: () =>
    wide(
      <EstimateChart
        stages={chartStages}
        now={T(22)}
        paceMinutes={12}
        paceName="Claude Sonnet, medium effort"
      />,
    ),
}

export const EstimateChartStage: StoryObj = {
  render: () =>
    wide(
      <EstimateChart
        variant="stage"
        stages={chartStages.slice(1)}
        now={T(22)}
        paceMinutes={12}
        paceName="Claude Sonnet, medium effort"
      />,
    ),
}

export const EstimateChartEmpty: StoryObj = {
  render: () =>
    wide(<EstimateChart stages={[]} now={T(22)} paceMinutes={12} paceName="Claude Sonnet" />),
}

export const Plan: StoryObj = {
  render: () => wide(<PhasePlan plan={buildPhasePlan({}, 1)} />),
}

export const PlayAll: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <PlayAllButton {...buildPlayAllButtonProps({}, 1)} />
      <PlayAllDialog
        {...buildPlayAllDialogProps(
          {
            open: true,
            rows: [
              buildPlayAllRow({}, 1),
              buildPlayAllRow({ checked: false, disabled: true, note: 'Waits for demo-1' }, 2),
              buildPlayAllRow({ error: 'Could not start' }, 3),
            ],
          },
          1,
        )}
      />
    </div>
  ),
}

export const Graph: StoryObj = {
  render: () => wide(<WorkGraph {...buildWorkGraphProps({}, 1)} />),
}

export const GraphWithFigures: StoryObj = {
  render: () =>
    wide(
      <WorkGraph
        {...buildWorkGraphProps(
          {
            activity: { '02': buildWorkGraphActivity({}, 1), '03': buildWorkGraphActivity({}, 2) },
            reorder: undefined,
          },
          1,
        )}
      />,
    ),
}
