import React from 'react'
import { fireEvent, screen, within } from '@testing-library/react'

import { USER_ACTIONS_ANCHOR, UserActionsPanel } from './UserActionsPanel'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { buildUserAction, buildUserActionsSummary } from '../../fixtures/groupC'

const summary = buildUserActionsSummary({ ready: 1, open: 2, guideMissing: 1 })

describe('UserActionsPanel', () => {
  beforeEach(() => buildUserAction.reset())

  it('renders nothing when the stage has no user steps', () => {
    const { container } = renderTracker(<UserActionsPanel actions={[]} summary={summary} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('lists the actions in the order given under the anchor, with readiness, guide and walkthrough', async () => {
    const actions = [
      buildUserAction(),
      buildUserAction({
        readiness: 'waiting',
        readinessLabel: 'Waiting on 1.2',
        readinessTone: 'wip',
        walkthrough: null,
        guideProgress: null,
      }),
    ]
    const { container } = renderTracker(
      <UserActionsPanel actions={actions} summary={summary} className="x" />,
    )
    expect(container.querySelector(`#${USER_ACTIONS_ANCHOR}`)).toHaveClass('x')
    expect(screen.getByText('1 ready · 2 open · 1 without a ready guide')).toBeInTheDocument()
    const rows = within(screen.getByRole('list', { name: 'User actions' })).getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect((await screen.findAllByText('token', {}, { timeout: 5000 }))[0]!.tagName).toBe('CODE')
    expect(rows[0]).toHaveAttribute('data-readiness', 'ready')
    expect(within(rows[0]!).getByRole('link', { name: '2.1' })).toHaveAttribute(
      'href',
      '/steps/demo-1:2.1',
    )
    expect(within(rows[0]!).getByText('Ready')).toBeInTheDocument()
    expect(within(rows[0]!).getByLabelText('Guide progress: 1 of 3 sections')).toHaveTextContent(
      '1 / 3',
    )
    expect(within(rows[0]!).getByRole('link', { name: 'Walkthrough' })).toHaveAttribute(
      'href',
      expect.stringContaining('/sessions/'),
    )
    expect(within(rows[0]!).getByText('Running')).toBeInTheDocument()
    expect(within(rows[1]!).getByText('Waiting on 1.2')).toBeInTheDocument()
    expect(within(rows[1]!).queryByLabelText(/Guide progress/)).toBeNull()
    expect(within(rows[1]!).queryByRole('link', { name: 'Walkthrough' })).toBeNull()
  })

  it('leaves the summary parts out when they are zero; a guide with no sections shows no progress', () => {
    const actions = [buildUserAction({ guideProgress: { done: 0, total: 0 } })]
    renderTracker(
      <UserActionsPanel actions={actions} summary={{ ready: 0, open: 1, guideMissing: 0 }} />,
    )
    expect(screen.getByText('1 open')).toBeInTheDocument()
    expect(screen.queryByLabelText(/Guide progress/)).toBeNull()
  })

  it('opens the guide in place when the host renders one', () => {
    const actions = [buildUserAction(), buildUserAction({ hasGuide: false })]
    renderTracker(
      <UserActionsPanel
        actions={actions}
        summary={summary}
        renderGuide={(a) => <p>Guide of {a.stepKey}</p>}
      />,
    )
    expect(screen.getAllByRole('button', { name: 'Open guide' })).toHaveLength(1)
    expect(screen.queryByText('Guide of 2.1')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Open guide' }))
    expect(screen.getByText('Guide of 2.1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide guide' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Hide guide' }))
    expect(screen.queryByText('Guide of 2.1')).toBeNull()
  })

  it('has no guide toggle without renderGuide', () => {
    renderTracker(<UserActionsPanel actions={[buildUserAction()]} summary={summary} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
