import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildCiQueuePanelModel,
  buildCiQueuePanelProps,
  buildCiQueueRow,
  buildMergeEdgesSectionProps,
  buildMergeQueueLane,
  buildMergeQueueModel,
  buildMergeQueuePanelProps,
  buildMergeQueuePr,
} from '../fixtures'
import { CiQueuePanel } from './CiQueuePanel'
import { MergeEdgesSection } from './MergeEdgesSection'
import { MergeQueuePanel } from './MergeQueuePanel'

// The ci-local and merge queue panels in the epic-tracker theme (design-system-tracker-1 4.6).
// No story screenshots yet: baselines need Docker, which the step sandbox lacks (follow-up). The app's page
// screenshots gate the pixels meanwhile.
const meta: Meta = {
  title: 'Organisms/Tracker/Queues',
  tags: ['!visual'],
  globals: { theme: 'epic-tracker' },
}
export default meta

const frame = (children: React.ReactNode) => <div style={{ width: 760 }}>{children}</div>

export const CiQueue: StoryObj = {
  render: () => frame(<CiQueuePanel {...buildCiQueuePanelProps({}, 1)} />),
}

export const CiQueueEmpty: StoryObj = {
  render: () =>
    frame(
      <CiQueuePanel
        queue={buildCiQueuePanelModel(
          { rows: [], summary: { running: 0, waiting: 0, clearsLabel: null, tests: null } },
          1,
        )}
      />,
    ),
}

export const CiQueueNoEstimates: StoryObj = {
  render: () =>
    frame(
      <CiQueuePanel
        queue={buildCiQueuePanelModel(
          {
            rows: [
              buildCiQueueRow(
                { percent: null, estimated: false, tests: null, timing: 'at least 4 min so far' },
                1,
              ),
              buildCiQueueRow(
                { percent: null, estimated: false, timing: 'waited 1 min · no estimate yet' },
                2,
              ),
            ],
          },
          1,
        )}
      />,
    ),
}

export const CiQueueStale: StoryObj = {
  tags: ['!visual'],
  render: () => frame(<CiQueuePanel queue={buildCiQueuePanelModel({ stale: true }, 1)} />),
}

export const MergeQueue: StoryObj = {
  render: () => frame(<MergeQueuePanel {...buildMergeQueuePanelProps({}, 1)} />),
}

export const MergeQueueHeld: StoryObj = {
  render: () =>
    frame(
      <MergeQueuePanel
        {...buildMergeQueuePanelProps({}, 1)}
        queue={buildMergeQueueModel(
          {
            mode: 'observe',
            stale: true,
            lanes: [
              buildMergeQueueLane(
                {
                  hold: {
                    kind: 'no_run',
                    pr: 'agrippa-io/react-components#201',
                    label: 'No ci-local run',
                    text: '#201 is at the head with no ci-ok, and no ci-local run is queued or running for it: nothing is checking it.',
                    attention: true,
                  },
                  prs: [
                    buildMergeQueuePr(
                      {
                        state: 'waiting_checks',
                        position: 1,
                        waitsFor: [],
                        ci: {
                          state: 'none',
                          host: '',
                          timing: '',
                          percent: null,
                          overdue: false,
                          farBack: false,
                          place: '',
                          ahead: 0,
                          words: 'no ci-local run is queued or running for it',
                          tests: null,
                        },
                      },
                      1,
                    ),
                    buildMergeQueuePr(
                      {
                        waitsFor: [
                          'agrippa-io/react-components#201',
                          '@agrippa-io/react-components@0.15.0',
                        ],
                      },
                      2,
                    ),
                  ],
                },
                1,
              ),
            ],
          },
          1,
        )}
      />,
    ),
}

export const MergeQueueEmpty: StoryObj = {
  render: () =>
    frame(
      <MergeQueuePanel
        {...buildMergeQueuePanelProps({}, 1)}
        queue={buildMergeQueueModel({ lanes: [] }, 1)}
      />,
    ),
}

export const MergeEdges: StoryObj = {
  render: () =>
    frame(
      <MergeEdgesSection
        {...buildMergeEdgesSectionProps({}, 1)}
        graph={<div style={{ height: 0 }} />}
      />,
    ),
}

export const MergeEdgesDenied: StoryObj = {
  render: () =>
    frame(
      <MergeEdgesSection
        {...buildMergeEdgesSectionProps({}, 1)}
        deniedReason="You can view this epic but not operate it."
        error="The precondition is not a known PR."
      />,
    ),
}
