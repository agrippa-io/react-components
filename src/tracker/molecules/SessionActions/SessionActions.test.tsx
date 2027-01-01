import React from 'react'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { SessionActions } from './SessionActions'
import { commandRefusal, sessionActions } from './sessionRules'

describe('sessionActions', () => {
  it('offers interrupt, pause and stop to a running session', () => {
    expect(sessionActions('running').map((a) => [a.kind, a.disabled, a.confirm])).toEqual([
      ['interrupt', null, false],
      ['pause', null, false],
      ['stop', null, true],
    ])
  })
  it('offers resume to a paused one, and refuses interrupt without a turn', () => {
    const a = sessionActions('paused')
    expect(a.map((x) => x.kind)).toEqual(['interrupt', 'resume', 'stop'])
    expect(a[0].disabled).toBe('No turn is running')
    expect(sessionActions('waiting_input')[0].disabled).toBeNull()
  })
  it('holds back what needs a started session', () => {
    const a = sessionActions('queued')
    expect(a[0].disabled).toBe("The session hasn't started yet")
    expect(a[2].disabled).toBeNull()
  })
  it('offers restart to a failed or stopped session, and nothing to a done one', () => {
    expect(sessionActions('failed')).toEqual([
      { kind: 'restart', label: 'Restart', disabled: null, confirm: true },
    ])
    expect(sessionActions('stopped')).toHaveLength(1)
    expect(sessionActions('done')).toEqual([])
  })
  it('explains a refusal', () => {
    expect(commandRefusal('restart', 'idle')).toBe(
      'Only a failed or stopped session can be restarted; this one is idle',
    )
    expect(commandRefusal('message', 'done')).toBe('The session has ended (done)')
    expect(commandRefusal('message', 'queued')).toBeNull()
  })
})

describe('SessionActions', () => {
  it('sends a plain action', () => {
    const onAction = vi.fn()
    render(<SessionActions state="running" onAction={onAction} className="x" />)
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(onAction).toHaveBeenCalledWith('pause')
  })

  it('asks before stop, with an optional trimmed reason', () => {
    const onAction = vi.fn()
    render(<SessionActions state="running" onAction={onAction} />)
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    fireEvent.change(screen.getByLabelText('Reason (optional)'), {
      target: { value: '  done here ' },
    })
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Stop' }))
    expect(onAction).toHaveBeenCalledWith('stop', 'done here')
  })

  it('restarts without a reason, and cancel drops the draft', async () => {
    const onAction = vi.fn()
    render(<SessionActions state="failed" onAction={onAction} />)
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(onAction).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Restart' }))
    expect(onAction).toHaveBeenCalledWith('restart', undefined)
  })

  it('closes the question with Escape', async () => {
    render(<SessionActions state="running" onAction={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('is off when pending or denied, and empty for a done session', () => {
    const { rerender, container } = render(
      <SessionActions state="running" onAction={vi.fn()} pending />,
    )
    expect((screen.getByRole('button', { name: 'Pause' }) as HTMLButtonElement).disabled).toBe(true)
    rerender(<SessionActions state="running" onAction={vi.fn()} deniedReason="No" />)
    expect((screen.getByRole('button', { name: 'Pause' }) as HTMLButtonElement).disabled).toBe(true)
    rerender(<SessionActions state="done" onAction={vi.fn()} />)
    expect(container.innerHTML).toBe('')
  })
})
