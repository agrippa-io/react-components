import React from 'react'
import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  buildEpicUserActionItem,
  buildEpicUserActionsSummary,
  buildUserActionGroup,
} from '../../fixtures'
import { renderThemed } from '../../molecules/renderThemed'
import { EpicUserActions } from './EpicUserActions'

// The markdown renderer is lazy and has its own tests: keep its late import out of these.
vi.mock('../../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))

const summary = { open: 7, ready: 1, guideMissing: 5 }

describe('EpicUserActions', () => {
  it('renders nothing when the epic has no open user step', () => {
    const { container } = renderThemed(
      <EpicUserActions summary={{ open: 0, ready: 0, guideMissing: 0 }} groups={[]} />,
    )
    expect(container.querySelector('#user-actions')).toBeNull()
  })

  it('lists the open steps by stage under #user-actions, each stage linking to its panel', () => {
    const { container } = renderThemed(
      <EpicUserActions
        summary={summary}
        groups={[buildUserActionGroup({}, 1), buildUserActionGroup({}, 2)]}
      />,
    )
    expect(container.querySelector('#user-actions')).not.toBeNull()
    const card = screen.getByRole('region', { name: 'User actions' })
    expect(within(card).getByText('1 ready · 7 open · 5 without a ready guide')).toBeTruthy()
    const stages = within(card).getAllByRole('region', { name: /^Stage / })
    expect(stages).toHaveLength(2)
    const first = within(stages[0]!)
    expect(first.getByRole('link', { name: 'Stage 01: Stage 1' }).getAttribute('href')).toBe(
      '/stages/demo-1:01#user-actions',
    )
    expect(first.getByText('1 ready · 2 open')).toBeTruthy()
    const rows = first.getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect(within(rows[0]!).getByRole('link').getAttribute('href')).toMatch(/^\/steps\//)
    expect(within(rows[0]!).getByLabelText(/^Guide progress: \d of 4 sections$/)).toBeTruthy()
    expect(within(rows[0]!).getByText('Ready')).toBeTruthy()
  })

  it('shows no guide progress without guide sections', () => {
    const group = buildUserActionGroup(
      {
        actions: [
          buildEpicUserActionItem({ guideProgress: null }, 1),
          buildEpicUserActionItem({ guideProgress: { done: 0, total: 0 } }, 2),
        ],
      },
      1,
    )
    renderThemed(<EpicUserActions summary={summary} groups={[group]} />)
    expect(screen.queryByLabelText(/^Guide progress/)).toBeNull()
  })

  it('leaves the ready part out of a stage with none ready', () => {
    renderThemed(
      <EpicUserActions summary={summary} groups={[buildUserActionGroup({ ready: 0 }, 1)]} />,
    )
    expect(screen.getByText('2 open')).toBeTruthy()
  })

  it('leaves out the parts of the aside that are zero', () => {
    renderThemed(
      <EpicUserActions
        summary={{ ...buildEpicUserActionsSummary(), open: 3, ready: 0, guideMissing: 0 }}
        groups={[]}
      />,
    )
    expect(screen.getByText('3 open')).toBeTruthy()
  })

  it('says when the stages are loading or one failed', () => {
    renderThemed(<EpicUserActions summary={summary} groups={[]} loading error="stage down" />)
    expect(screen.getByText('Loading the user actions…')).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toBe(
      'Could not load the user actions: stage down',
    )
  })
})
