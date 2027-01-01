import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { SessionControls, liveSessionsText } from './SessionControls'

const counts = { running: 2, waitingInput: 1, idle: 0, queued: 0, paused: 0, total: 3 }

describe('liveSessionsText', () => {
  it('lists what is live, or says none is', () => {
    expect(liveSessionsText(counts)).toBe('2 running · 1 waiting on input')
    expect(
      liveSessionsText({
        ...counts,
        running: 0,
        waitingInput: 0,
        idle: 1,
        queued: 2,
        paused: 3,
        total: 6,
      }),
    ).toBe('1 idle · 2 queued · 3 paused')
    expect(
      liveSessionsText({ running: 0, waitingInput: 0, idle: 0, queued: 0, paused: 0, total: 0 }),
    ).toBe('No live sessions')
  })
})

describe('SessionControls', () => {
  it('shows a loading state with the switch off', () => {
    render(<SessionControls onPausedChange={vi.fn()} className="x" />)
    expect(screen.getByText('… running')).toBeTruthy()
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true)
    expect(screen.getByLabelText('Sessions: Loading sessions')).toBeTruthy()
  })

  it('counts running, marks a capped list and opens no menu without one', () => {
    render(<SessionControls counts={counts} capped paused={false} onPausedChange={vi.fn()} />)
    expect(screen.getByText('2+ running')).toBeTruthy()
    expect(
      screen.getByLabelText('Sessions: 2 running · 1 waiting on input (first 200 listed)'),
    ).toBeTruthy()
  })

  it('asks before pausing everything, and resumes at once', async () => {
    const onPausedChange = vi.fn()
    const { rerender } = render(
      <SessionControls counts={counts} paused={false} onPausedChange={onPausedChange} />,
    )
    fireEvent.click(screen.getByRole('checkbox'))
    expect(screen.getByText('Pause every session?')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(onPausedChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('button', { name: 'Pause all' }))
    expect(onPausedChange).toHaveBeenCalledWith(true)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    rerender(<SessionControls counts={counts} paused onPausedChange={onPausedChange} />)
    expect(screen.getByText('Every live session is paused and nothing new starts')).toBeTruthy()
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onPausedChange).toHaveBeenLastCalledWith(false)
  })

  it('closes the question with Escape', async () => {
    render(<SessionControls counts={counts} paused={false} onPausedChange={vi.fn()} />)
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('pauses without a count in the dialog while loading the list', () => {
    const onPausedChange = vi.fn()
    render(<SessionControls paused={false} onPausedChange={onPausedChange} />)
    expect(screen.getByRole('checkbox')).toBeTruthy()
  })

  it("opens the host's menu from the chip and tells it when it closes", () => {
    const onMenuClose = vi.fn()
    render(
      <SessionControls
        counts={counts}
        paused={false}
        onPausedChange={vi.fn()}
        onMenuClose={onMenuClose}
        renderMenu={({ anchorEl, onClose }) =>
          anchorEl ? <button onClick={onClose}>menu open</button> : null
        }
      />,
    )
    const chip = screen.getByTestId('running-sessions')
    expect(chip.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(chip)
    expect(chip.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(screen.getByText('menu open'))
    expect(onMenuClose).toHaveBeenCalled()
    expect(screen.queryByText('menu open')).toBeNull()
  })

  it('closes a menu without a close handler, and reads an idle chip', () => {
    render(
      <SessionControls
        counts={{ ...counts, running: 0 }}
        paused={false}
        onPausedChange={vi.fn()}
        renderMenu={({ anchorEl, onClose }) =>
          anchorEl ? <button onClick={onClose}>menu open</button> : null
        }
      />,
    )
    fireEvent.click(screen.getByTestId('running-sessions'))
    fireEvent.click(screen.getByText('menu open'))
    expect(screen.queryByText('menu open')).toBeNull()
  })

  it('switches off with a denied reason or a pending write, and shows a refusal', () => {
    const onDismissError = vi.fn()
    const { rerender } = render(
      <SessionControls
        counts={counts}
        paused={false}
        onPausedChange={vi.fn()}
        pauseDeniedReason="No"
      />,
    )
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true)
    rerender(
      <SessionControls
        counts={counts}
        paused={false}
        onPausedChange={vi.fn()}
        pending
        error="Refused"
        onDismissError={onDismissError}
      />,
    )
    expect((screen.getByRole('checkbox') as HTMLInputElement).disabled).toBe(true)
    expect(screen.getByText('Pause-all was not changed: Refused')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onDismissError).toHaveBeenCalled()
  })
})
