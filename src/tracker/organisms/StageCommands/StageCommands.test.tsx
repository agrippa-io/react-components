import React from 'react'
import { act, fireEvent, screen } from '@testing-library/react'
import { vi } from 'vitest'

import { StageCommands } from './StageCommands'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { buildStageCommand } from '../../fixtures/groupA'

describe('StageCommands', () => {
  beforeEach(() => buildStageCommand.reset())
  afterEach(() => vi.useRealTimers())

  it('lists each command with its label', () => {
    renderTracker(<StageCommands commands={buildStageCommand.list(2)} className="x" />)
    expect(screen.getByText('Command 1')).toBeInTheDocument()
    expect(screen.getByText('npm run epic -- stage demo-1 02')).toBeInTheDocument()
  })

  it('copies a command and says so for a moment', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    renderTracker(<StageCommands commands={buildStageCommand.list(1)} />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy: npm run epic -- stage demo-1 01' }))
    })
    expect(writeText).toHaveBeenCalledWith('npm run epic -- stage demo-1 01')
    expect(screen.getByRole('button', { name: /Copy:/ })).toHaveTextContent('✓')
    await act(async () => {
      vi.advanceTimersByTime(1600)
    })
    expect(screen.getByRole('button', { name: /Copy:/ })).toHaveTextContent('⧉')
  })

  it('leaves the line selectable when the clipboard is unavailable', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    renderTracker(<StageCommands commands={buildStageCommand.list(1)} />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy:/ }))
    })
    expect(screen.getByRole('button', { name: /Copy:/ })).toHaveTextContent('⧉')
  })
})
