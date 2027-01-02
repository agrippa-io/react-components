import React from 'react'
import { screen, within } from '@testing-library/react'

import { StageStepsTable } from './StageStepsTable'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { buildStageStepRow } from '../../fixtures/groupA'
import { FIXTURE_NOW } from '../../../fixtures'

const now = FIXTURE_NOW.toISOString()

describe('StageStepsTable', () => {
  it('shows a row per step with its checks, and counts the open ones', () => {
    buildStageStepRow.reset()
    const steps = [
      buildStageStepRow(),
      buildStageStepRow({ status: 'done', leaf: false, depth: 1, wave: 2 }),
    ]
    renderTracker(<StageStepsTable steps={steps} now={now} className="x" />)
    expect(screen.getByText('1 open of 1')).toBeInTheDocument()
    const [, row] = screen.getAllByRole('row')
    expect(within(row!).getByRole('link', { name: '1.1' })).toHaveAttribute(
      'href',
      '/steps/demo-1:1.1',
    )
    expect(within(row!).getByText('5m ago')).toBeInTheDocument()
    expect(within(row!).getByText('1/3')).toBeInTheDocument()
    expect(within(row!).getByText('2/3')).toBeInTheDocument()
    expect(within(row!).getByText('1 failing')).toBeInTheDocument()
    expect(within(row!).getByText('run 4127: tests')).toBeInTheDocument()
    expect(row).toHaveAttribute('data-ready', 'false')
  })

  it('marks ready steps; missing values show a dash', () => {
    const step = buildStageStepRow({
      status: 'planned',
      ready: true,
      startedAt: null,
      estimateLabel: null,
      prs: 0,
      ci: null,
      criteria: { done: 0, total: 0 },
      tests: { passing: 0, failing: 0, total: 0 },
    })
    renderTracker(<StageStepsTable steps={[step]} now={now} />)
    const [, row] = screen.getAllByRole('row')
    expect(row).toHaveAttribute('data-ready', 'true')
    expect(within(row!).getAllByText('—')).toHaveLength(6)
  })

  it('links a step CI run to the portal, and shows a failed one plain', () => {
    const linked = buildStageStepRow({
      ci: { text: 'run 1 failed at lint', failed: true, href: 'https://ci/1', state: 'failed' },
    })
    const plain = buildStageStepRow(
      { ci: { text: 'run 2: build', failed: false, href: null, state: 'running' } },
      2,
    )
    renderTracker(<StageStepsTable steps={[linked, plain]} now={now} />)
    expect(screen.getByRole('link', { name: 'run 1 failed at lint' })).toHaveAttribute(
      'href',
      'https://ci/1',
    )
    expect(screen.getByText('run 2: build').closest('td')).toHaveAttribute(
      'data-run-state',
      'running',
    )
  })

  it('says so with no steps', () => {
    renderTracker(<StageStepsTable steps={[]} />)
    expect(screen.getByText(/No steps yet/)).toBeInTheDocument()
  })
})
