import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { EstimateControls } from './EstimateControls'

const models = [
  { id: 'm1', name: 'Model One', note: 'Fast' },
  { id: 'm2', name: 'Model Two' },
]
const efforts = [
  { id: 'low', name: 'Low' },
  { id: 'high', name: 'High' },
]

describe('EstimateControls', () => {
  it('shows the choice and reports a change of each', () => {
    const onModelChange = vi.fn()
    const onEffortChange = vi.fn()
    render(
      <EstimateControls
        model="m1"
        effort="low"
        models={models}
        efforts={efforts}
        perStepLabel="12m"
        onModelChange={onModelChange}
        onEffortChange={onEffortChange}
        className="x"
      />,
    )
    expect(screen.getByText('Model One')).toBeTruthy()
    expect(screen.getByText('≈ 12m per step')).toBeTruthy()
    fireEvent.mouseDown(screen.getByLabelText('Model'))
    expect(screen.getByText('Fast')).toBeTruthy()
    fireEvent.click(within(screen.getByRole('listbox')).getByText('Model Two'))
    expect(onModelChange).toHaveBeenCalledWith('m2')
    fireEvent.mouseDown(screen.getByLabelText('Effort'))
    fireEvent.click(within(screen.getByRole('listbox')).getByText('High'))
    expect(onEffortChange).toHaveBeenCalledWith('high')
  })

  it('falls back to the id for a model it has no name for', () => {
    render(
      <EstimateControls
        model="gone"
        effort="low"
        models={models}
        efforts={efforts}
        perStepLabel="1m"
        onModelChange={vi.fn()}
        onEffortChange={vi.fn()}
      />,
    )
    expect(screen.getByText('gone')).toBeTruthy()
  })
})
