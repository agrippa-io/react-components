import React from 'react'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { LiveSessionsMenu } from './LiveSessionsMenu'
import { renderTracker } from '../shared/renderTracker'
import { buildLiveCrumb, buildLiveRow, buildLiveSection } from '../../fixtures/groupC'

const sections = () => {
  buildLiveRow.reset()
  return [
    buildLiveSection({
      bucket: 'blocked',
      label: 'Blocked',
      rows: [buildLiveRow({ state: 'waiting_input', stateReason: 'needs you', role: 'stage' })],
    }),
    buildLiveSection({
      bucket: 'running',
      label: 'Running',
      rows: [
        buildLiveRow({ sessionId: 'run', transcriptHref: '/sessions/run' }),
        buildLiveRow({ sessionId: 'nap', state: 'paused', description: null, progress: null }),
      ],
    }),
    buildLiveSection({
      bucket: 'queued',
      label: 'Queued',
      rows: [buildLiveRow({ sessionId: 'q', state: 'queued' })],
    }),
  ]
}

function setup(over: Partial<React.ComponentProps<typeof LiveSessionsMenu>> = {}) {
  const onControl = vi.fn()
  const onClose = vi.fn()
  const anchor = document.createElement('div')
  document.body.appendChild(anchor)
  const utils = renderTracker(
    <LiveSessionsMenu
      anchorEl={anchor}
      onClose={onClose}
      sections={sections()}
      onControl={onControl}
      queueHref="/queue"
      {...over}
    />,
  )
  return { onControl, onClose, ...utils }
}
const section = (name: string) => within(screen.getByRole('region', { name }))

describe('LiveSessionsMenu', () => {
  it('lists the sections with their counts', () => {
    setup()
    const menu = screen.getByRole('dialog', { name: 'Live sessions' })
    expect(
      within(menu)
        .getAllByRole('heading')
        .map((h) => h.textContent),
    ).toEqual(['Blocked · 1', 'Running · 2', 'Queued · 1'])
  })

  it('a row: breadcrumb links, progress, state text and transcript link; a link closes the menu', async () => {
    const { onClose } = setup()
    const running = section('Running')
    expect(running.getAllByRole('link', { name: 'demo-1 Demo epic' })[0]).toHaveAttribute(
      'href',
      '/epics/demo-1',
    )
    expect(running.getAllByRole('link', { name: '01 Stage one' })[0]).toHaveAttribute(
      'href',
      '/stages/demo-1:01',
    )
    expect(running.getAllByRole('link', { name: '1.1 Wire it' })[0]).toHaveAttribute(
      'href',
      '/steps/demo-1:1.1',
    )
    expect(running.getByRole('progressbar', { name: 'Progress: 2 / 5 steps' })).toHaveAttribute(
      'aria-valuenow',
      '40',
    )
    expect(section('Blocked').getByText(/Waiting on input · needs you/)).toBeInTheDocument()
    await userEvent.click(running.getAllByRole('link', { name: 'transcript' })[0]!)
    expect(onClose).toHaveBeenCalled()
    expect(running.getAllByRole('link', { name: 'transcript' })[0]).toHaveAttribute(
      'href',
      '/sessions/run',
    )
  })

  it('a scope loads its progress: an indeterminate bar', () => {
    setup()
    expect(
      section('Running').getByRole('progressbar', { name: 'Progress loading' }),
    ).toBeInTheDocument()
  })

  it('tooltips show where it is and the description, or say there is none', async () => {
    setup()
    await userEvent.hover(section('Running').getAllByTestId('live-session-summary')[0]!)
    const tip = await screen.findByRole('tooltip')
    expect(tip).toHaveTextContent('demo-1 Demo epic › 01 Stage one › 1.1 Wire it')
    expect(tip).toHaveTextContent('Wire the panel to the store.')
    await userEvent.unhover(section('Running').getAllByTestId('live-session-summary')[0]!)
    await userEvent.hover(section('Running').getAllByTestId('live-session-summary')[1]!)
    expect(await screen.findByText('No description')).toBeInTheDocument()
  })

  it('pauses, resumes and terminates (after asking)', async () => {
    const { onControl } = setup()
    const running = section('Running')
    await userEvent.click(running.getAllByRole('button', { name: 'Pause' })[0]!)
    expect(onControl).toHaveBeenLastCalledWith({ sessionId: 'run', kind: 'pause' })
    await userEvent.click(running.getByRole('button', { name: 'Resume' }))
    expect(onControl).toHaveBeenLastCalledWith({ sessionId: 'nap', kind: 'resume' })
    await userEvent.click(running.getAllByRole('button', { name: 'Terminate' })[0]!)
    expect(screen.getByRole('dialog', { name: 'Terminate this session?' })).toHaveTextContent(
      'demo-1 Demo epic › 01 Stage one › 1.1 Wire it:',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Terminate this session?' })).toBeNull(),
    )
    expect(onControl).toHaveBeenCalledTimes(2)
    await userEvent.click(running.getAllByRole('button', { name: 'Terminate' })[0]!)
    await userEvent.click(
      within(screen.getByRole('dialog', { name: 'Terminate this session?' })).getByRole('button', {
        name: 'Terminate',
      }),
    )
    expect(onControl).toHaveBeenLastCalledWith({
      sessionId: 'run',
      kind: 'stop',
      reason: 'terminated from the runs menu',
    })
  })

  it('a queued session cannot be paused, with the reason; a denied epic keeps both controls off', () => {
    setup({ deniedFor: (epic) => (epic === 'demo-1' ? 'Needs operate' : null) })
    for (const b of screen.getAllByRole('button', { name: /Pause|Resume|Terminate/ }))
      expect(b).toBeDisabled()
  })

  it('a queued session: pause is off but terminate is on', () => {
    setup()
    const q = section('Queued')
    expect(q.getByRole('button', { name: 'Pause' })).toBeDisabled()
    expect(q.getByRole('button', { name: 'Terminate' })).toBeEnabled()
  })

  it('a pending session waits for its control', () => {
    setup({ pendingId: 'run' })
    expect(section('Running').getAllByRole('button', { name: 'Pause' })[0]).toBeDisabled()
    expect(section('Running').getByRole('button', { name: 'Resume' })).toBeEnabled()
  })

  it('shows loading, empty and a refused control', async () => {
    const dismiss = vi.fn()
    const { rerender } = setup({ sections: undefined })
    expect(screen.getByText('Loading sessions…')).toBeInTheDocument()
    rerender(
      <LiveSessionsMenu
        anchorEl={document.body}
        onClose={() => {}}
        sections={[]}
        onControl={() => {}}
        error="nope"
        onDismissError={dismiss}
      />,
    )
    expect(screen.getByText('No live sessions')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('The session was not changed: nope')
    await userEvent.click(within(screen.getByRole('alert')).getByRole('button'))
    expect(dismiss).toHaveBeenCalled()
  })

  it('the footer links to the queue with its counts, or is plain text without a link', () => {
    const { rerender } = setup({ queue: { running: 2, waiting: 1 } })
    expect(
      screen.getByRole('link', { name: 'ci-local queue: 2 running, 1 waiting' }),
    ).toHaveAttribute('href', '/queue')
    rerender(
      <LiveSessionsMenu
        anchorEl={document.body}
        onClose={() => {}}
        sections={[]}
        onControl={() => {}}
      />,
    )
    expect(screen.getByText('ci-local queue')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /ci-local queue/ })).toBeNull()
  })

  it('with an epic order, a second tab holds it and hides the sessions', async () => {
    setup({ epicOrder: <div>order content</div> })
    expect(screen.queryByText('order content')).toBeNull()
    await userEvent.click(screen.getByRole('tab', { name: 'Epic order' }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('order content')
    expect(screen.queryByRole('region', { name: 'Running' })).toBeNull()
    await userEvent.click(screen.getByRole('tab', { name: 'Sessions' }))
    expect(screen.getByRole('region', { name: 'Running' })).toBeInTheDocument()
  })

  it('a crumb without a title shows its key alone; Escape closes the menu, or just the terminate question', async () => {
    const row = buildLiveRow({ crumbs: [buildLiveCrumb({ title: null }, 1)] })
    const { onClose } = setup({ sections: [buildLiveSection({ rows: [row] })] })
    const link = screen.getByRole('link', { name: 'demo-1' })
    expect(link).toHaveTextContent(/^demo-1$/)
    await userEvent.click(screen.getByRole('button', { name: 'Terminate' }))
    expect(screen.getByRole('dialog', { name: 'Terminate this session?' })).toHaveTextContent(
      'demo-1: the running turn',
    )
    await userEvent.keyboard('{Escape}')
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Terminate this session?' })).toBeNull(),
    )
    expect(onClose).not.toHaveBeenCalled()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
