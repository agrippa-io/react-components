import React from 'react'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  buildAcceptanceCriterion,
  buildLinkItem,
  buildPipelineStage,
  buildStepChangeRow,
  buildStepLinkRow,
  buildStepProgress,
  buildStepTestRow,
  buildTimelineEntry,
  buildWalkthroughDenial,
} from '../fixtures'
import { renderThemed } from '../molecules/renderThemed'
import { AcceptanceCriteriaList } from './AcceptanceCriteriaList'
import { StepChangesTable } from './StepChangesTable'
import { StepLinksPanel } from './StepLinksPanel'
import { StepProgressPanel } from './StepProgressPanel'
import { StepTestsTable } from './StepTestsTable'
import { StepTimeline } from './StepTimeline'
import { WalkthroughBar } from './WalkthroughBar'

// The markdown renderer is lazy and has its own tests: keep its late import out of these.
vi.mock('../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))

describe('AcceptanceCriteriaList', () => {
  it('counts the criteria met and marks each one', () => {
    renderThemed(
      <AcceptanceCriteriaList
        criteria={[buildAcceptanceCriterion({}, 1), buildAcceptanceCriterion({}, 2)]}
      />,
    )
    expect(screen.getByText('1 of 2 met')).toBeTruthy()
    expect(screen.getAllByRole('img', { name: 'Met' })).toHaveLength(1)
    expect(screen.getAllByRole('img', { name: 'Not met' })).toHaveLength(1)
  })

  it('says so when there are none', () => {
    renderThemed(<AcceptanceCriteriaList criteria={[]} />)
    expect(screen.getByText('No acceptance criteria yet.')).toBeTruthy()
  })
})

describe('StepChangesTable', () => {
  it('lists each change with its status and the count done', () => {
    renderThemed(
      <StepChangesTable
        changes={[
          buildStepChangeRow({ symbol: null }, 1),
          buildStepChangeRow({ status: 'planned' }, 2),
        ]}
      />,
    )
    const table = screen.getByRole('table', { name: 'Changes' })
    expect(within(table).getByText('src/thing1.ts')).toBeTruthy()
    expect(within(table).getByText('whole file')).toBeTruthy()
    expect(screen.getByText('1 of 2 done')).toBeTruthy()
    expect(within(table).queryByText('Step')).toBeNull()
  })

  it('adds the Step column on the stage page: a link to the step, or "stage"', () => {
    renderThemed(
      <StepChangesTable
        showStep
        changes={[buildStepChangeRow({}, 1), buildStepChangeRow({ step: null }, 2)]}
      />,
    )
    expect(screen.getByRole('columnheader', { name: 'Step' })).toBeTruthy()
    expect(screen.getByRole('link', { name: '1.1' }).getAttribute('href')).toMatch(/^\/steps\//)
    expect(screen.getByText('stage')).toBeTruthy()
  })

  it('says so when there are none', () => {
    renderThemed(<StepChangesTable changes={[]} />)
    expect(screen.getByText('No changes recorded yet.')).toBeTruthy()
  })
})

describe('StepTestsTable', () => {
  it('summarises the results and shows each case', () => {
    renderThemed(
      <StepTestsTable
        tests={[
          buildStepTestRow({}, 1),
          buildStepTestRow({ status: 'failing' }, 2),
          buildStepTestRow({ status: 'skipped' }, 3),
          buildStepTestRow({ status: 'planned' }, 4),
        ]}
      />,
    )
    expect(screen.getByText('1 passing · 1 failing · 1 planned · 1 skipped')).toBeTruthy()
    expect(
      within(screen.getByRole('table', { name: 'Tests' })).getByText('does thing 2'),
    ).toBeTruthy()
  })

  it('adds the Step column and says so when there are none', () => {
    const { unmount } = renderThemed(
      <StepTestsTable
        showStep
        tests={[buildStepTestRow({}, 1), buildStepTestRow({ step: null }, 2)]}
      />,
    )
    expect(screen.getByRole('columnheader', { name: 'Step' })).toBeTruthy()
    unmount()
    renderThemed(<StepTestsTable tests={[]} />)
    expect(screen.getByText('No test cases recorded yet.')).toBeTruthy()
  })
})

describe('StepLinksPanel', () => {
  it('groups links by kind, with the state and the owning step', () => {
    renderThemed(
      <StepLinksPanel
        links={[
          buildStepLinkRow({ label: 'gateway#7' }, 1),
          buildLinkItem({ kind: 'release', label: 'http 1.2.0', state: null }, 2),
          buildLinkItem({ kind: 'doc', label: 'runbook' }, 3),
          buildLinkItem({ kind: 'other', label: 'board' }, 4),
        ]}
      />,
    )
    const prs = screen.getByRole('group', { name: 'Pull requests' })
    expect(within(prs).getByRole('link', { name: 'gateway#7' }).getAttribute('target')).toBe(
      '_blank',
    )
    expect(within(prs).getByText('merged')).toBeTruthy()
    expect(within(prs).getByRole('link', { name: '1.1' })).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Releases' })).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Docs' })).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Other' })).toBeTruthy()
  })

  it('links the ci run of a PR when it has one', () => {
    renderThemed(
      <StepLinksPanel
        links={[
          {
            ...buildLinkItem({ label: 'gateway#7' }, 1),
            ciRun: { number: 5, href: 'https://portal.test/ci/5' },
          },
        ]}
      />,
    )
    expect(
      screen.getByRole('link', { name: 'ci-ok run 5 for gateway#7' }).getAttribute('href'),
    ).toBe('https://portal.test/ci/5')
  })

  it('says so when there are none', () => {
    renderThemed(<StepLinksPanel links={[]} />)
    expect(screen.getByText('No PRs or releases linked yet.')).toBeTruthy()
  })
})

describe('StepProgressPanel', () => {
  it('shows the pipeline, the figures and the tallies', () => {
    renderThemed(
      <StepProgressPanel
        progress={buildStepProgress()}
        status="in_progress"
        estimateBasis="the model"
      />,
    )
    expect(screen.getByLabelText('Status pipeline')).toBeTruthy()
    expect(screen.getByText('50%')).toBeTruthy()
    expect(screen.getByText('1h')).toBeTruthy()
    expect(screen.getByText('default: the model')).toBeTruthy()
    expect(screen.getByText('45m')).toBeTruthy()
    expect(screen.getByLabelText('Acceptance criteria: 1 of 2')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('says when the step is not started, has nothing to count and is set on the step', () => {
    renderThemed(
      <StepProgressPanel
        progress={buildStepProgress({
          percent: null,
          elapsedMinutes: null,
          criteria: { done: 0, total: 0 },
          estimate: { minutes: 90, source: 'step' },
          stages: [
            buildPipelineStage({ state: 'current', at: null }),
            buildPipelineStage({ status: 'in_progress', state: 'upcoming', at: null }),
          ],
        })}
        status="planned"
        estimateBasis=""
      />,
    )
    expect(screen.getByText('Not started')).toBeTruthy()
    expect(screen.getByText('add criteria, changes or tests')).toBeTruthy()
    expect(screen.getByText('set on the step')).toBeTruthy()
    expect(screen.getByText('none yet')).toBeTruthy()
  })

  it('flags an overrun and the failing tests, and a blocked or left out step', () => {
    const over = buildStepProgress({
      elapsedMinutes: 200,
      overEstimate: true,
      failingTests: 2,
      estimate: { minutes: 60, source: 'step' },
    })
    const { unmount } = renderThemed(
      <StepProgressPanel progress={over} status="blocked" estimateBasis="" />,
    )
    expect(screen.getByText('over the estimate by 2h 20m')).toBeTruthy()
    expect(screen.getByText(/2 failing/)).toBeTruthy()
    expect(screen.getByText('This step is blocked.')).toBeTruthy()
    unmount()
    renderThemed(<StepProgressPanel progress={over} status="left_out" estimateBasis="" />)
    expect(screen.getByText('This step was left out.')).toBeTruthy()
  })

  it('completes every stage once the step is done', () => {
    renderThemed(
      <StepProgressPanel
        progress={buildStepProgress({
          stages: [buildPipelineStage(), buildPipelineStage({ status: 'done' })],
        })}
        status="done"
        estimateBasis=""
      />,
    )
    expect(screen.getAllByText('Done').length).toBeGreaterThan(0)
  })
})

describe('StepTimeline', () => {
  it('lists the newest event first, with a count, an actor and a link to the step', () => {
    renderThemed(
      <StepTimeline
        epicKey="demo"
        entries={[
          buildTimelineEntry({ kind: 'blocker', message: 'first' }, 1),
          buildTimelineEntry({ kind: 'odd', message: 'second', actor: null, step: null }, 2),
        ]}
      />,
    )
    const items = within(screen.getByRole('list', { name: 'Step events' })).getAllByRole('listitem')
    expect(items.map((i) => i.getAttribute('data-kind'))).toEqual(['odd', 'blocker'])
    expect(screen.getByText('2 events')).toBeTruthy()
    expect(screen.getByRole('link', { name: '1.1' }).getAttribute('href')).toBe('/steps/demo:1.1')
  })

  it('does not link the step without an epic key, and counts one event', () => {
    renderThemed(<StepTimeline entries={[buildTimelineEntry({}, 1)]} title="Stage events" />)
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText('1 event')).toBeTruthy()
    expect(screen.getByRole('list', { name: 'Stage events' })).toBeTruthy()
  })

  it('says so when empty, with the default or a given note', () => {
    const { unmount } = renderThemed(<StepTimeline entries={[]} />)
    expect(screen.getByText(/Nothing recorded yet/)).toBeTruthy()
    unmount()
    renderThemed(<StepTimeline entries={[]} empty="Quiet." />)
    expect(screen.getByText('Quiet.')).toBeTruthy()
  })
})

describe('WalkthroughBar', () => {
  it('offers Walk me through it and starts one', async () => {
    const onStart = vi.fn()
    renderThemed(<WalkthroughBar running={null} denial={null} onStart={onStart} />)
    await userEvent.click(screen.getByRole('button', { name: 'Walk me through it' }))
    expect(onStart).toHaveBeenCalled()
    expect(screen.getByTestId('walkthrough-note').textContent).toMatch(/Claude leads you/)
  })

  it('turns the button off with the reason, and links the walkthrough already running', () => {
    renderThemed(<WalkthroughBar running={null} denial={buildWalkthroughDenial()} />)
    expect(
      (screen.getByRole('button', { name: 'Walk me through it' }) as HTMLButtonElement).disabled,
    ).toBe(true)
    expect(screen.getByRole('link', { name: 'Open the walkthrough' }).getAttribute('href')).toBe(
      '/sessions/session-0001',
    )
  })

  it('gives a denial without a session no link, and turns the button off while pending', () => {
    renderThemed(<WalkthroughBar running={null} denial={null} pending error="Boom" />)
    expect(
      (screen.getByRole('button', { name: 'Walk me through it' }) as HTMLButtonElement).disabled,
    ).toBe(true)
    expect(screen.getByRole('alert').textContent).toBe('Boom')
  })

  it('shows the running walkthrough with its session link and stops it', async () => {
    const onStop = vi.fn()
    renderThemed(
      <WalkthroughBar
        running={{ id: 's1', state: 'running', href: '/sessions/s1' }}
        denial={null}
        onStop={onStop}
      />,
    )
    expect(screen.getByText('Running')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open its session page' }).getAttribute('href')).toBe(
      '/sessions/s1',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Stop walkthrough' }))
    expect(onStop).toHaveBeenCalled()
  })

  it('lets a denial with no link through', () => {
    renderThemed(
      <WalkthroughBar
        running={null}
        denial={{ reason: 'No runner is online.', sessionHref: null }}
      />,
    )
    expect(screen.getByText('No runner is online.')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })
})
