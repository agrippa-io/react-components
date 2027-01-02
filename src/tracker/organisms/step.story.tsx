import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  buildAcceptanceCriterion,
  buildGuide,
  buildGuideOption,
  buildGuideProgress,
  buildGuideRunnerProps,
  buildGuideSection,
  buildHandBackField,
  buildLinkItem,
  buildPipelineStage,
  buildStepChangeRow,
  buildStepLinkRow,
  buildStepProgress,
  buildStepTestRow,
  buildTimelineEntry,
  buildWalkthroughDenial,
} from '../fixtures'
import { AcceptanceCriteriaList } from './AcceptanceCriteriaList'
import { GuideRunner } from './GuideRunner'
import { StepChangesTable } from './StepChangesTable'
import { StepLinksPanel } from './StepLinksPanel'
import { StepProgressPanel } from './StepProgressPanel'
import { StepTestsTable } from './StepTestsTable'
import { StepTimeline } from './StepTimeline'
import { WalkthroughBar } from './WalkthroughBar'

// The step page's panels, in the Epic Tracker's own theme (design-system-tracker-1 4.3).
const meta: Meta = {
  title: 'Tracker/Organisms/Step',
  globals: { theme: 'epic-tracker' },
  tags: ['!visual'],
}
export default meta

const wrap = (children: React.ReactNode) => <div style={{ maxWidth: 880 }}>{children}</div>
const person = { kind: 'person' as const, label: 'matt@example.com' }

export const AcceptanceCriteria: StoryObj = {
  render: () => wrap(<AcceptanceCriteriaList criteria={buildAcceptanceCriterion.list(3)} />),
}
export const AcceptanceCriteriaEmpty: StoryObj = {
  render: () => wrap(<AcceptanceCriteriaList criteria={[]} />),
}

export const Changes: StoryObj = {
  render: () =>
    wrap(
      <StepChangesTable
        changes={[
          ...buildStepChangeRow.list(2),
          buildStepChangeRow({ symbol: null, status: 'planned' }, 3),
        ]}
      />,
    ),
}
export const ChangesOnTheStagePage: StoryObj = {
  render: () =>
    wrap(
      <StepChangesTable
        showStep
        changes={[...buildStepChangeRow.list(2), buildStepChangeRow({ step: null }, 3)]}
      />,
    ),
}
export const ChangesEmpty: StoryObj = { render: () => wrap(<StepChangesTable changes={[]} />) }

export const Tests: StoryObj = {
  render: () =>
    wrap(
      <StepTestsTable
        tests={[
          buildStepTestRow({}, 1),
          buildStepTestRow({ status: 'failing' }, 2),
          buildStepTestRow({ status: 'planned' }, 3),
          buildStepTestRow({ status: 'skipped' }, 4),
        ]}
      />,
    ),
}
export const TestsOnTheStagePage: StoryObj = {
  render: () => wrap(<StepTestsTable showStep tests={buildStepTestRow.list(2)} />),
}
export const TestsEmpty: StoryObj = { render: () => wrap(<StepTestsTable tests={[]} />) }

export const Links: StoryObj = {
  render: () =>
    wrap(
      <StepLinksPanel
        links={[
          {
            ...buildLinkItem({ label: 'gateway#7' }, 1),
            ciRun: { number: 5, href: 'https://portal.example.test/ci/5' },
          },
          buildStepLinkRow({ label: 'http#3' }, 2),
          buildLinkItem({ kind: 'release', label: 'node-http 1.2.0', state: null }, 3),
          buildLinkItem({ kind: 'doc', label: 'Runbook', state: null }, 4),
        ]}
      />,
    ),
}
export const LinksEmpty: StoryObj = { render: () => wrap(<StepLinksPanel links={[]} />) }

export const Progress: StoryObj = {
  render: () =>
    wrap(
      <StepProgressPanel
        progress={buildStepProgress()}
        status="in_progress"
        estimateBasis="the default model"
      />,
    ),
}
export const ProgressOverEstimate: StoryObj = {
  render: () =>
    wrap(
      <StepProgressPanel
        progress={buildStepProgress({
          elapsedMinutes: 200,
          overEstimate: true,
          failingTests: 1,
          estimate: { minutes: 60, source: 'step' },
        })}
        status="in_review"
        estimateBasis=""
      />,
    ),
}
export const ProgressBlocked: StoryObj = {
  render: () =>
    wrap(
      <StepProgressPanel
        progress={buildStepProgress({
          percent: null,
          elapsedMinutes: null,
          stages: [buildPipelineStage({ at: null, state: 'upcoming' })],
        })}
        status="blocked"
        estimateBasis="the default model"
      />,
    ),
}

export const Timeline: StoryObj = {
  render: () =>
    wrap(
      <StepTimeline
        epicKey="demo"
        entries={[
          buildTimelineEntry({ kind: 'status' }, 1),
          buildTimelineEntry({ kind: 'blocker', message: 'Waiting on `the runner`' }, 2),
          buildTimelineEntry({ kind: 'commit', actor: null, source: 'tracker', step: null }, 3),
        ]}
      />,
    ),
}
export const TimelineEmpty: StoryObj = { render: () => wrap(<StepTimeline entries={[]} />) }

export const WalkthroughIdle: StoryObj = {
  render: () => wrap(<WalkthroughBar running={null} denial={null} onStart={() => {}} />),
}
export const WalkthroughDenied: StoryObj = {
  render: () => wrap(<WalkthroughBar running={null} denial={buildWalkthroughDenial()} />),
}
export const WalkthroughRunning: StoryObj = {
  render: () =>
    wrap(
      <WalkthroughBar
        running={{ id: 's1', state: 'running', href: '/sessions/s1' }}
        denial={null}
        onStop={() => {}}
      />,
    ),
}
export const WalkthroughFailed: StoryObj = {
  render: () =>
    wrap(
      <WalkthroughBar running={null} denial={null} error="Could not start: no runner is online." />,
    ),
}

export const Guide: StoryObj = {
  render: () => wrap(<GuideRunner {...buildGuideRunnerProps({}, 1)} />),
}
export const GuideEveryKind: StoryObj = {
  render: () =>
    wrap(
      <GuideRunner
        {...buildGuideRunnerProps(
          {
            guide: buildGuide(
              {
                progress: { done: 1, total: 5 },
                sections: [
                  buildGuideSection(
                    { progress: buildGuideProgress({ state: 'done', by: person }, 1) },
                    1,
                  ),
                  buildGuideSection(
                    {
                      kind: 'command',
                      shell: 'npm run check',
                      runByUser: false,
                      readOnly: true,
                      expect: 'exit 0',
                    },
                    2,
                  ),
                  buildGuideSection(
                    {
                      kind: 'check',
                      probeText:
                        "curl -sS -o /dev/null -w '%{http_code}' -X GET http://localhost:3000/health",
                      expect: 'it answers',
                      expectStatus: 200,
                      optional: true,
                    },
                    3,
                  ),
                  buildGuideSection(
                    {
                      kind: 'decision',
                      question: 'Which plan?',
                      field: 'plan',
                      options: buildGuideOption.list(2),
                    },
                    4,
                  ),
                  buildGuideSection({ kind: 'handBack' }, 5),
                ],
                handBack: [
                  buildHandBackField(
                    {
                      name: 'plan',
                      label: 'Plan',
                      kind: 'choice',
                      options: [{ value: 'option-1', label: 'Option 1' }],
                    },
                    1,
                  ),
                ],
              },
              1,
            ),
          },
          1,
        )}
        inline={{ 'section-2': <span>An open input request for this section.</span> }}
      />,
    ),
}
export const GuideClosed: StoryObj = {
  render: () =>
    wrap(
      <GuideRunner
        {...buildGuideRunnerProps(
          { stepStatus: 'done', stepResult: 'Handed back **3** values' },
          1,
        )}
      />,
    ),
}
export const GuideReadOnly: StoryObj = {
  render: () =>
    wrap(
      <GuideRunner
        {...buildGuideRunnerProps(
          { deniedReason: 'You need write access on this epic.', progressError: 'Conflict' },
          1,
        )}
      />,
    ),
}
export const GuideEmpty: StoryObj = {
  render: () =>
    wrap(
      <GuideRunner
        {...buildGuideRunnerProps(
          {
            guide: buildGuide(
              {
                state: 'failed',
                failureReason: 'no runbook found',
                sections: [],
                handBack: [],
                prerequisites: [],
                summary: '',
              },
              1,
            ),
          },
          1,
        )}
      />,
    ),
}
