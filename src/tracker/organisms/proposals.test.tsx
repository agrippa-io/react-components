import React from 'react'
import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import {
  buildProposalCompareProps,
  buildProposalDiffModel,
  buildProposalOption,
  buildProposalReportProps,
  buildRecommendation,
} from '../fixtures'
import { renderThemed } from '../molecules/renderThemed'
import { orderComparison, ProposalCompare, ProposalDiffView } from './ProposalCompare'
import { ProposalReport } from './ProposalReport'

describe('ProposalReport', () => {
  it('shows the scores, the recommendations by priority and the audit matrix', () => {
    const props = buildProposalReportProps({})
    renderThemed(<ProposalReport {...props} className="r" />)
    expect(screen.getByText('2 services · 1 apps · 1 packages')).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Testing: 45%' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Recommendations' })).toBeTruthy()
    expect(screen.getAllByRole('article').length).toBe(props.report.recommendations.length)
    expect(screen.getByRole('table', { name: 'Operational excellence by repo' })).toBeTruthy()
  })

  it('filters the matrix by repo kind and category', () => {
    renderThemed(<ProposalReport {...buildProposalReportProps({})} />)
    fireEvent.click(screen.getByRole('button', { name: 'Packages' }))
    expect(screen.getByText('No repos of this kind are checked in this category.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'All' }))
    fireEvent.click(screen.getByRole('tab', { name: 'Testing' }))
    expect(screen.getByText('No repos of this kind are checked in this category.')).toBeTruthy()
  })

  it('says when there is nothing to recommend', () => {
    const base = buildProposalReportProps({})
    renderThemed(
      <ProposalReport
        report={{
          ...base.report,
          recommendations: [],
          skipped: [{ path: '/a/b', detail: 'linked worktree' }],
        }}
      />,
    )
    expect(screen.getByText('Nothing to recommend: every check passes.')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Skipped · 1' })).toBeTruthy()
    expect(screen.getByText('linked worktree', { exact: false })).toBeTruthy()
  })

  it('lists the exempt checks with their reason, and notes a capped repo', () => {
    renderThemed(<ProposalReport {...buildProposalReportProps({})} />)
    expect(screen.getByText('Exempt checks · 1')).toBeTruthy()
    expect(screen.getByText('Storybook only', { exact: false })).toBeTruthy()
    expect(screen.getByText('file cap reached: some files not read')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Services' }))
    expect(screen.queryByText('Exempt checks · 1')).toBeNull()
    expect(buildRecommendation({}, 1).id).toBeTruthy()
  })
})

describe('ProposalDiffView', () => {
  it('shows drops, new and gone areas, repo changes and the counts', () => {
    const diff = buildProposalDiffModel({
      score: { from: 60, to: 55, change: -5 },
      categories: [
        {
          category: 'operations',
          label: 'Operations',
          from: 50,
          to: 50,
          change: 0,
          areas: [
            { area: 'Added', from: null, to: 10, change: 0 },
            { area: 'Dropped', from: 10, to: null, change: 0 },
            { area: 'Same', from: 5, to: 5, change: 0 },
          ],
        },
      ],
      recommendations: { from: 1, to: 2, added: 2, removed: 1 },
      reposAdded: ['new-repo'],
      reposRemoved: ['old-repo'],
      repos: [],
    })
    renderThemed(<ProposalDiffView diff={diff} />)
    expect(screen.getByLabelText('change -5')).toBeTruthy()
    expect(screen.getByText('new')).toBeTruthy()
    expect(screen.getByText('gone')).toBeTruthy()
    expect(screen.queryByText('Same')).toBeNull()
    expect(screen.getByText(/Recommendations 1 → 2 \(2 new, 1 gone\)/)).toBeTruthy()
    expect(screen.getByText('Repos added: new-repo')).toBeTruthy()
    expect(screen.getByText('Repos removed: old-repo')).toBeTruthy()
    expect(screen.getByText('No repo changed')).toBeTruthy()
  })

  it('lists each changed repo with its checks', () => {
    renderThemed(<ProposalDiffView diff={buildProposalDiffModel({})} />)
    expect(screen.getByText(/Repos changed \(\d+\)/)).toBeTruthy()
  })
})

describe('ProposalCompare', () => {
  const current = { id: 'cur', createdAt: '2026-10-01T00:00:00.000Z' }
  const later = buildProposalOption({
    id: 'later',
    createdAt: '2026-12-01T00:00:00.000Z',
    score: 70,
  })
  const earlier = buildProposalOption({
    id: 'earlier',
    createdAt: '2026-09-01T00:00:00.000Z',
    score: 50,
  })

  it('orders the pair by time, so a positive change is an improvement', () => {
    expect(orderComparison(current, later)).toEqual({
      fromId: 'cur',
      toId: 'later',
      otherIsEarlier: false,
    })
    expect(orderComparison(current, earlier)).toEqual({
      fromId: 'earlier',
      toId: 'cur',
      otherIsEarlier: true,
    })
    expect(orderComparison(current, null)).toEqual({
      fromId: 'cur',
      toId: null,
      otherIsEarlier: false,
    })
  })

  it('offers only other finished proposals and reports the choice', () => {
    const onOtherChange = vi.fn()
    renderThemed(
      <ProposalCompare
        {...buildProposalCompareProps({
          current,
          otherId: '',
          diff: null,
          onOtherChange,
          proposals: [
            buildProposalOption({ id: 'cur' }),
            later,
            buildProposalOption({ id: 'bad', status: 'failed' }),
          ],
        })}
      />,
    )
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Compare with' }))
    const options = within(screen.getByRole('listbox')).getAllByRole('option')
    expect(options).toHaveLength(2)
    fireEvent.click(options[1]!)
    expect(onOtherChange).toHaveBeenCalledWith('later')
  })

  it('shows the span, the diff, a loading state and an error', () => {
    const props = buildProposalCompareProps({ current, otherId: 'later', proposals: [later] })
    const { rerender, container } = renderThemed(<ProposalCompare {...props} />)
    expect(screen.getByText(/^From .* to /)).toBeTruthy()
    expect(screen.getByLabelText('Changes')).toBeTruthy()
    rerender(<ProposalCompare {...props} diff={null} loading />)
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeTruthy()
    rerender(<ProposalCompare {...props} diff={null} error="fetch failed" />)
    expect(screen.getByRole('alert').textContent).toContain('fetch failed')
    expect(container.querySelector('[data-ui="proposal-compare"]')).toBeTruthy()
  })

  it('renders nothing when there is no other finished proposal', () => {
    const { container } = renderThemed(
      <ProposalCompare
        {...buildProposalCompareProps({ current, proposals: [buildProposalOption({ id: 'cur' })] })}
      />,
    )
    expect(container.querySelector('[data-ui="proposal-compare"]')).toBeNull()
  })
})
