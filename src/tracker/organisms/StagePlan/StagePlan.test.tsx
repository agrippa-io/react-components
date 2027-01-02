import React from 'react'
import { screen, within } from '@testing-library/react'

import { StagePlan } from './StagePlan'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { buildStagePlanStep, buildStageWave } from '../../fixtures/groupA'

describe('StagePlan', () => {
  it('one serial wave with a ready step; a key with no step row is shown plain', () => {
    buildStagePlanStep.reset()
    const plan = [buildStageWave({ mode: 'serial', steps: ['1.1', 'ghost'] })]
    renderTracker(
      <StagePlan plan={plan} steps={[buildStagePlanStep({ dependsOn: [] })]} className="x" />,
    )
    expect(screen.getByText('1 wave · ready now: 1.1')).toBeInTheDocument()
    const wave = screen.getByRole('listitem', { name: 'Wave 1' })
    expect(within(wave).getByText('ready')).toBeInTheDocument()
    expect(within(wave).getByRole('link', { name: '1.1' })).toHaveAttribute(
      'href',
      '/steps/demo-1:1.1',
    )
    expect(within(wave).getByText('ghost').tagName).toBe('SPAN')
    expect(within(wave).queryByRole('link', { name: 'ghost' })).toBeNull()
  })

  it('shows what a step waits on and says when nothing is ready', () => {
    buildStagePlanStep.reset()
    const steps = [
      buildStagePlanStep({ ready: false, status: 'blocked', dependsOn: ['1.0', '0.9'] }),
    ]
    renderTracker(
      <StagePlan
        plan={[buildStageWave({ steps: ['1.1'] }), buildStageWave({ steps: [] })]}
        steps={steps}
      />,
    )
    expect(screen.getByText('2 waves · nothing ready to start')).toBeInTheDocument()
    expect(screen.getByText('after 1.0, 0.9')).toBeInTheDocument()
    expect(screen.queryByText('ready')).toBeNull()
  })

  it('says so with no plan', () => {
    renderTracker(<StagePlan plan={[]} steps={[]} />)
    expect(screen.getByText('No steps to plan yet.')).toBeInTheDocument()
  })
})
