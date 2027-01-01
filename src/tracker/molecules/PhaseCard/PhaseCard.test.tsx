import React from 'react'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { buildPhaseCardItem } from '../../fixtures'
import { renderThemed } from '../renderThemed'
import { PhaseCard } from './PhaseCard'

describe('PhaseCard', () => {
  it('shows rank, reasons, estimate and the next steps', () => {
    renderThemed(
      <PhaseCard rec={buildPhaseCardItem({ estimate: { steps: 1, timeLabel: '2h' } })} />,
    )
    expect(screen.getByLabelText('Step 1')).toBeTruthy()
    expect(screen.getByText('Unblocks 2 other epics')).toBeTruthy()
    expect(screen.getByText(/≈ 2h to complete · 1 step$/)).toBeTruthy()
    expect(screen.getByText(/^Next:/)).toBeTruthy()
  })

  it('pluralises steps, flags a circular reference and truncates long titles', () => {
    const long = 'x'.repeat(60)
    renderThemed(
      <PhaseCard
        rec={buildPhaseCardItem({
          circular: true,
          next: [{ key: '1.1', title: long, status: 'in_progress' }],
        })}
      />,
    )
    expect(screen.getByText(/≈ 2h 30m to complete · 12 steps/)).toBeTruthy()
    expect(screen.getByText(/Circular reference/)).toBeTruthy()
    expect(screen.getByTitle(`1.1: ${long} (in progress)`).textContent).toContain('…')
  })

  it('points at closing the slices when nothing is open', () => {
    const { unmount } = renderThemed(
      <PhaseCard rec={buildPhaseCardItem({ next: [], estimate: undefined, remainingSlices: 1 })} />,
    )
    expect(screen.getByText('No open items: close the remaining slice.')).toBeTruthy()
    expect(screen.queryByText(/to complete/)).toBeNull()
    unmount()
    renderThemed(<PhaseCard rec={buildPhaseCardItem({ next: [], remainingSlices: 3 })} />)
    expect(screen.getByText('No open items: close the remaining slices.')).toBeTruthy()
  })
})
