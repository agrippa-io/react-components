import React from 'react'
import { screen } from '@testing-library/react'

import { StageProgressPanel } from './StageProgressPanel'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { buildStageProgress } from '../../fixtures/groupA'

describe('StageProgressPanel', () => {
  it('shows the figures, the steps bar and the tallies', () => {
    renderTracker(<StageProgressPanel progress={buildStageProgress()} className="x" />)
    expect(screen.getByText('40%')).toBeInTheDocument()
    expect(screen.getByText('2 of 5 steps closed')).toBeInTheDocument()
    expect(screen.getByText('5h')).toBeInTheDocument()
    expect(screen.getByText('sum of the steps · 1 not estimated')).toBeInTheDocument()
    expect(screen.getByText('3h')).toBeInTheDocument()
    expect(screen.getByText('2h done')).toBeInTheDocument()
    expect(screen.getByText('2h 20m')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: '2 done, 1 in progress, 2 planned' }),
    ).toBeInTheDocument()
    expect(screen.getByText('4 / 7 · 1 failing')).toBeInTheDocument()
    expect(screen.queryByText('longer than the whole estimate')).toBeNull()
  })

  it('a stage-level estimate with every step estimated; statuses missing from the counts are skipped', () => {
    const progress = {
      ...buildStageProgress(),
      steps: { total: 1, closed: 1, byStatus: { done: 1 } },
      estimate: {
        totalMinutes: 60,
        doneMinutes: 60,
        remainingMinutes: 0,
        unestimatedSteps: 0,
        source: 'stage' as const,
      },
      elapsedMinutes: 30,
      tests: { passing: 1, failing: 0, total: 1 },
    }
    renderTracker(<StageProgressPanel progress={progress} />)
    expect(screen.getByText('set on the stage')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '1 done' })).toBeInTheDocument()
    expect(screen.getByText('1 / 1')).toBeInTheDocument()
  })

  it('warns when the time elapsed passes the whole estimate', () => {
    renderTracker(
      <StageProgressPanel progress={{ ...buildStageProgress(), elapsedMinutes: 400 }} />,
    )
    expect(screen.getByText('longer than the whole estimate')).toBeInTheDocument()
  })

  it('no estimate, not started, no steps', () => {
    const progress = {
      ...buildStageProgress(),
      percent: 0,
      steps: { total: 0, closed: 0, byStatus: {} },
      estimate: {
        totalMinutes: null,
        remainingMinutes: null,
        doneMinutes: 0,
        source: 'steps' as const,
        unestimatedSteps: 0,
      },
      elapsedMinutes: null,
    }
    renderTracker(<StageProgressPanel progress={progress} />)
    expect(screen.getByText('no step has an estimate')).toBeInTheDocument()
    expect(screen.getByText('Not started')).toBeInTheDocument()
    expect(screen.getByText('No steps yet.')).toBeInTheDocument()
    expect(screen.queryByRole('img')).toBeNull()
  })
})
