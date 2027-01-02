import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildJobAttempt,
  buildJobDetailModel,
  buildJobDetailProps,
  buildJobTarget,
  buildRunGraphEpic,
  buildRunGraphJob,
  buildRunGraphProps,
  buildRunGraphSlice,
  buildRunRow,
  buildRunShellListProps,
  buildRunsTableProps,
} from '../fixtures'
import { JobDetail } from './JobDetail'
import { RunGraph } from './RunGraph'
import { RunShellList } from './RunShellList'
import { RunsTable } from './RunsTable'

// The run panels in the epic-tracker theme (design-system-tracker-1 4.6). Fixed sizes and a fixed clock.
// No story screenshots yet: baselines need Docker, which the step sandbox lacks (follow-up). The app's page
// screenshots gate the pixels meanwhile.
const meta: Meta = {
  title: 'Organisms/Tracker/Runs',
  tags: ['!visual'],
  globals: { theme: 'epic-tracker' },
}
export default meta

export const Table: StoryObj = { render: () => <RunsTable {...buildRunsTableProps({}, 1)} /> }

export const TableEmpty: StoryObj = {
  render: () => <RunsTable runs={[]} now={buildRunsTableProps({}, 1).now} />,
}

export const TableFailedRun: StoryObj = {
  render: () => (
    <RunsTable
      now={buildRunsTableProps({}, 1).now}
      runs={[
        buildRunRow(
          {
            state: 'failed',
            finishedAt: buildRunRow({}, 1).createdAt,
            jobs: { pending: 0, running: 0, finished: 2, failed: 3 },
          },
          4,
        ),
      ]}
    />
  ),
}

export const ShellList: StoryObj = {
  render: () => (
    <div style={{ width: 360 }}>
      <RunShellList {...buildRunShellListProps({}, 1)} />
    </div>
  ),
}

export const Graph: StoryObj = {
  render: () => (
    <div style={{ width: 720 }}>
      <RunGraph {...buildRunGraphProps({}, 1)} selectedJobId="job-0001" />
    </div>
  ),
}

export const GraphEmptyEpic: StoryObj = {
  render: () => (
    <RunGraph
      runId="run-1"
      graphs={[
        buildRunGraphEpic({ columns: [], edges: [] }, 1),
        buildRunGraphEpic(
          {
            epicKey: 'theme-builder-1',
            columns: [
              {
                stage: null,
                mode: null,
                slices: [
                  buildRunGraphSlice(
                    {
                      state: 'failed',
                      steps: [
                        buildRunGraphJob({ state: 'failed', error: 'tsc failed', attempts: 2 }, 5),
                      ],
                    },
                    1,
                  ),
                ],
              },
            ],
            edges: [],
          },
          2,
        ),
      ]}
    />
  ),
}

export const Job: StoryObj = {
  render: () => (
    <div style={{ width: 520 }}>
      <JobDetail
        {...buildJobDetailProps({}, 1)}
        attempts={[buildJobAttempt({}, 1), buildJobAttempt({}, 2)]}
      />
    </div>
  ),
}

export const JobFailed: StoryObj = {
  render: () => (
    <div style={{ width: 520 }}>
      <JobDetail
        {...buildJobDetailProps({}, 1)}
        job={buildJobDetailModel(
          { state: 'failed', error: 'tsc failed', exitCode: 1, lastLog: [] },
          2,
        )}
        attempts={[]}
        target={{ ...buildJobTarget({}, 1), item: null }}
      />
    </div>
  ),
}

export const JobMissing: StoryObj = {
  render: () => (
    <div style={{ width: 520 }}>
      <JobDetail {...buildJobDetailProps({}, 1)} job={null} />
    </div>
  ),
}
