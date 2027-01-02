import React from 'react'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { buildMergeEdgesPr, buildMergeEdgesSectionProps } from '../../fixtures'
import { renderTracker } from '../../molecules/shared/renderTracker'
import { MergeEdgesSection } from './MergeEdgesSection'

describe('MergeEdgesSection', () => {
  it('renders nothing without a PR', () => {
    const { container } = renderTracker(
      <MergeEdgesSection {...buildMergeEdgesSectionProps()} prs={[]} />,
    )
    expect(container.textContent).toBe('')
  })

  it('shows each PR with its state, its edges, the graph slot and a remove button', () => {
    const onRemove = vi.fn()
    renderTracker(
      <MergeEdgesSection
        {...buildMergeEdgesSectionProps()}
        onRemove={onRemove}
        graph={<p>drawing</p>}
        className="x"
      />,
    )
    expect(screen.getByText('Merge order')).toBeTruthy()
    expect(screen.getByText('drawing')).toBeTruthy()
    const [first] = screen.getAllByTestId('merge-pr')
    expect(
      within(first).getByRole('link', { name: 'react-components#201' }).getAttribute('href'),
    ).toBe('https://example.test/pr/201')
    expect(within(first).getByText('blocked')).toBeTruthy()
    expect(within(first).getByText('Merges after')).toBeTruthy()
    expect(within(first).getByText('Holds back')).toBeTruthy()
    expect(within(first).getByText('unmet · pr body')).toBeTruthy()
    expect(within(first).getByText('unmet · manual · unverified')).toBeTruthy()
    expect(within(first).getByText('react-epic-tracker#301').tagName).toBe('SPAN')
    expect(within(first).getAllByText('next').length).toBe(1)
    fireEvent.click(screen.getAllByRole('button', { name: /Remove edge/ })[0])
    expect(onRemove).toHaveBeenCalledWith(
      'agrippa-io/react-components#201',
      'agrippa-io/react-components#200',
    )
  })

  it('shows a met edge, a PR without edges and an unknown state', () => {
    const pr = buildMergeEdgesPr({ waits: [], holds: [] }, 1)
    const met = buildMergeEdgesPr({}, 2)
    met.waits[0].met = true
    met.waits[0].verified = true
    met.waits[0].other.state = 'unknown'
    renderTracker(<MergeEdgesSection {...buildMergeEdgesSectionProps()} prs={[pr, met]} />)
    const [bare] = screen.getAllByTestId('merge-pr')
    expect(within(bare).queryByText('Merges after')).toBeNull()
    expect(within(bare).queryByText('Holds back')).toBeNull()
    expect(screen.getByText('met · pr body')).toBeTruthy()
    expect(screen.getByText('unknown')).toBeTruthy()
  })

  it('adds an edge for the chosen PR and clears the field once it is added', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined)
    renderTracker(<MergeEdgesSection {...buildMergeEdgesSectionProps()} onAdd={onAdd} />)
    const add = screen.getByRole('button', { name: 'Add edge' })
    expect((add as HTMLButtonElement).disabled).toBe(true)
    const field = screen.getByLabelText('Merges after') as HTMLInputElement
    fireEvent.change(field, { target: { value: ' owner/repo#9 ' } })
    fireEvent.mouseDown(screen.getByRole('combobox'))
    fireEvent.click(within(screen.getByRole('listbox')).getByText('react-components#202'))
    fireEvent.click(screen.getByRole('button', { name: 'Add edge' }))
    expect(onAdd).toHaveBeenCalledWith('agrippa-io/react-components#202', 'owner/repo#9')
    await waitFor(() => expect(field.value).toBe(''))
  })

  it('keeps the field when the add fails and when the callback returns nothing', async () => {
    const onAdd = vi.fn().mockRejectedValue(new Error('no'))
    const { rerender } = renderTracker(
      <MergeEdgesSection {...buildMergeEdgesSectionProps()} onAdd={onAdd} error="no" />,
    )
    expect(screen.getByRole('alert').textContent).toBe('no')
    const field = screen.getByLabelText('Merges after') as HTMLInputElement
    fireEvent.change(field, { target: { value: 'x#1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add edge' }))
    await waitFor(() => expect(onAdd).toHaveBeenCalled())
    expect(field.value).toBe('x#1')
    rerender(<MergeEdgesSection {...buildMergeEdgesSectionProps()} onAdd={() => undefined} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add edge' }))
    await waitFor(() =>
      expect((screen.getByLabelText('Merges after') as HTMLInputElement).value).toBe(''),
    )
  })

  it('turns every control off and says why when the user may not operate, and while a change is pending', () => {
    const { rerender } = renderTracker(
      <MergeEdgesSection
        {...buildMergeEdgesSectionProps()}
        deniedReason="You may only view this epic"
      />,
    )
    expect((screen.getByLabelText('Merges after') as HTMLInputElement).disabled).toBe(true)
    expect(
      (screen.getAllByRole('button', { name: /Remove edge/ })[0] as HTMLButtonElement).disabled,
    ).toBe(true)
    expect((screen.getByRole('button', { name: 'Add edge' }) as HTMLButtonElement).disabled).toBe(
      true,
    )
    rerender(<MergeEdgesSection {...buildMergeEdgesSectionProps()} pending />)
    expect(
      (screen.getAllByRole('button', { name: /Remove edge/ })[0] as HTMLButtonElement).disabled,
    ).toBe(true)
  })
})
