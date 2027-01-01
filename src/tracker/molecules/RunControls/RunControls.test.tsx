import React from 'react'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { RunControls } from './RunControls'

const all = { start: true, stop: true, restart: true, terminate: true }

describe('RunControls', () => {
  it('sends start and stop at once', () => {
    const onAction = vi.fn()
    render(<RunControls available={all} onAction={onAction} className="x" />)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(onAction.mock.calls).toEqual([['start'], ['stop']])
  })

  it('asks before restart and terminate, and can be cancelled', async () => {
    const onAction = vi.fn()
    render(<RunControls available={all} onAction={onAction} />)
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }))
    expect(screen.getByText('Restart the failed sessions?')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(onAction).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Terminate' }))
    expect(screen.getByText('Terminate this run?')).toBeTruthy()
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Terminate' }))
    expect(onAction).toHaveBeenCalledWith('terminate')
  })

  it('closes the question with Escape', async () => {
    render(<RunControls available={all} onAction={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Terminate' }))
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('confirms a restart', () => {
    const onAction = vi.fn()
    render(<RunControls available={all} onAction={onAction} />)
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Restart' }))
    expect(onAction).toHaveBeenCalledWith('restart')
  })

  it('disables what is unavailable, pending or denied, and shows the error', () => {
    const onDismissError = vi.fn()
    const { rerender } = render(
      <RunControls
        available={{ ...all, stop: false }}
        onAction={vi.fn()}
        error="Boom"
        onDismissError={onDismissError}
      />,
    )
    expect((screen.getByRole('button', { name: 'Stop' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onDismissError).toHaveBeenCalled()
    rerender(<RunControls available={all} onAction={vi.fn()} pending />)
    expect((screen.getByRole('button', { name: 'Start' }) as HTMLButtonElement).disabled).toBe(true)
    rerender(<RunControls available={all} onAction={vi.fn()} deniedReason="Not yours" />)
    expect((screen.getByRole('button', { name: 'Start' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText('Not yours')).toBeTruthy()
  })
})
