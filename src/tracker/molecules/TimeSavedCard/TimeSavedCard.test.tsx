import React from 'react'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { buildTimeSaved } from '../../fixtures'
import { renderThemed } from '../renderThemed'
import { TimeSavedCard } from './TimeSavedCard'

describe('TimeSavedCard', () => {
  it('shows productivity, time saved and the two figures', () => {
    renderThemed(<TimeSavedCard value={buildTimeSaved()} where="in this epic" />)
    expect(screen.getByText('1.3x')).toBeTruthy()
    expect(screen.getByText('Time saved')).toBeTruthy()
    expect(screen.getByText('1h')).toBeTruthy()
    expect(screen.getByText('4h')).toBeTruthy()
    expect(screen.getByText('3h')).toBeTruthy()
    expect(screen.getByText('On 5 finished steps in this epic.')).toBeTruthy()
  })

  it('reads over the estimate in its own wording', () => {
    renderThemed(
      <TimeSavedCard
        value={buildTimeSaved({ estimated: 60, actual: 90, saved: -30, finished: 1 })}
        where="here"
      />,
    )
    expect(screen.getByText('Over estimate')).toBeTruthy()
    expect(screen.getByText('+30m')).toBeTruthy()
    expect(screen.getByText('On 1 finished step here.')).toBeTruthy()
  })

  it('shows dashes and a note before anything is finished', () => {
    const empty = buildTimeSaved({ estimated: 0, actual: 0, saved: 0, finished: 0 })
    const { unmount } = renderThemed(<TimeSavedCard value={empty} where="in this epic" />)
    expect(screen.getAllByText('—')).toHaveLength(2)
    expect(screen.getByText('Fills in as steps in this epic finish.')).toBeTruthy()
    unmount()
    renderThemed(<TimeSavedCard value={empty} className="x" />)
    expect(screen.getByText('Fills in once the step is done.')).toBeTruthy()
  })

  it('explains a step on its own page', () => {
    renderThemed(<TimeSavedCard value={buildTimeSaved()} />)
    expect(screen.getByText('Its estimate against the time it took.')).toBeTruthy()
  })
})
