import { act, createEvent, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { EpicPriorityList } from './EpicPriorityList'
import { renderTracker } from '../shared/renderTracker'
import type { EpicPriorityItem } from '../../types/groupA'

const e = (
  key: string,
  rank: number,
  stage: number,
  blockers: string[] = [],
  dependents: string[] = [],
): EpicPriorityItem => ({
  key,
  title: key.toUpperCase(),
  status: 'planned',
  rank,
  stage,
  blockers,
  dependents,
})
// b-1 builds on a-1; x-1 stands alone. Stage 3 is empty.
const entries = [e('a-1', 1, 1, [], ['b-1']), e('x-1', 2, 1), e('b-1', 3, 2, ['a-1'])]
const layout = [['a-1', 'x-1'], ['b-1'], []]

const row = (key: string) =>
  document.querySelector(`[data-testid="epic-priority-row"][data-key="${key}"]`)!
const stage = (n: number) =>
  document.querySelector(`[data-testid="epic-stage"][data-stage="${n}"]`)!
const dataTransfer = () => ({ setData: vi.fn(), effectAllowed: '', dropEffect: '' })

/** A drag event with a dataTransfer (jsdom has none). */
function drag(type: 'dragStart' | 'dragOver' | 'drop', el: Element, dt = dataTransfer()) {
  const event = createEvent[type](el)
  Object.defineProperty(event, 'dataTransfer', { value: dt })
  fireEvent(el, event)
  return event
}

const list = (props: Partial<Parameters<typeof EpicPriorityList>[0]> = {}) =>
  renderTracker(
    <EpicPriorityList entries={entries} layout={layout} onReorder={vi.fn()} {...props} />,
  )

describe('EpicPriorityList', () => {
  it('lists the epics in stages, in order, with what each waits for; empty stages too', () => {
    list()
    expect(screen.getAllByTestId('epic-stage').map((r) => r.getAttribute('aria-label'))).toEqual([
      'Stage 1: 2 epics',
      'Stage 2: 1 epic',
      'Stage 3: empty',
    ])
    expect(
      screen.getAllByTestId('epic-priority-row').map((r) => r.getAttribute('aria-label')),
    ).toEqual(['1. a-1: A-1, stage 1', '2. x-1: X-1, stage 1', '3. b-1: B-1, stage 2, after a-1'])
  })

  it("drops an epic on another (its place, in its stage) or on a stage (last there); refuses a stage before its blocker's", () => {
    const onReorder = vi.fn()
    list({ onReorder })
    drag('dragStart', row('x-1'))
    expect(drag('dragOver', row('b-1')).defaultPrevented).toBe(true)
    drag('drop', row('b-1'))
    expect(onReorder).toHaveBeenLastCalledWith([['a-1'], ['x-1', 'b-1'], []])

    drag('dragStart', row('x-1'))
    drag('dragOver', stage(3))
    expect(getComputedStyle(stage(3)).boxShadow).toContain('inset 0 -2px 0')
    drag('drop', stage(3))
    expect(onReorder).toHaveBeenLastCalledWith([['a-1'], ['b-1'], ['x-1']])

    drag('dragStart', row('b-1'))
    // Stage 1 holds b-1's blocker: dimmed while dragging, and the drop isn't allowed.
    expect(stage(1)).toHaveAttribute('data-dimmed', 'true')
    expect(row('a-1')).toHaveAttribute('data-dimmed', 'true')
    expect(drag('dragOver', row('a-1')).defaultPrevented).toBe(false)
    drag('drop', stage(1))
    expect(onReorder).toHaveBeenCalledTimes(2)
    expect(screen.getByRole('alert')).toHaveTextContent(
      "b-1 builds on a-1, so it can't be in a stage before or with it",
    )
    // A drop that changes nothing (b-1 is already last in stage 2) is ignored, without a reason.
    drag('dragStart', row('b-1'))
    drag('drop', stage(2))
    expect(onReorder).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('marks where a drop lands, and ignores drags from elsewhere', () => {
    const onReorder = vi.fn()
    list({ onReorder })
    // Not one of ours: nothing happens.
    expect(drag('dragOver', row('a-1')).defaultPrevented).toBe(false)
    drag('drop', row('a-1'))
    drag('drop', stage(1))
    expect(drag('dragOver', stage(1)).defaultPrevented).toBe(false)
    expect(onReorder).not.toHaveBeenCalled()

    drag('dragStart', row('a-1'))
    drag('dragOver', row('a-1'))
    drag('dragOver', row('x-1'))
    drag('dragOver', row('x-1'))
    expect(getComputedStyle(row('x-1')).boxShadow).toContain('inset 0 2px 0')
    // Leaving another row (the pointer already over this one) keeps the mark.
    fireEvent.dragLeave(row('b-1'))
    fireEvent.dragLeave(stage(2))
    expect(getComputedStyle(row('x-1')).boxShadow).toContain('inset 0 2px 0')
    fireEvent.dragLeave(row('x-1'))
    expect(getComputedStyle(row('x-1')).boxShadow).toBe('none')
    drag('dragOver', stage(1))
    fireEvent.dragLeave(stage(1))
    expect(getComputedStyle(stage(1)).boxShadow).toBe('none')
    fireEvent.dragEnd(row('a-1'))
  })

  it('moves with the arrow keys on a handle, across a stage edge, within the graph', async () => {
    const onReorder = vi.fn()
    list({ onReorder })
    act(() => screen.getByRole('button', { name: 'Move x-1' }).focus())
    await userEvent.keyboard('{Enter}')
    expect(onReorder).not.toHaveBeenCalled()
    await userEvent.keyboard('{ArrowUp}')
    expect(onReorder).toHaveBeenLastCalledWith([['x-1', 'a-1'], ['b-1'], []])
    await userEvent.keyboard('{ArrowDown}')
    expect(onReorder).toHaveBeenLastCalledWith([['a-1'], ['x-1', 'b-1'], []])
    act(() => screen.getByRole('button', { name: 'Move b-1' }).focus())
    await userEvent.keyboard('{ArrowUp}')
    expect(onReorder).toHaveBeenCalledTimes(2)
    expect(screen.getByRole('alert')).toHaveTextContent('b-1 builds on a-1')
    // At the very top: nowhere to go, no reason.
    act(() => screen.getByRole('button', { name: 'Move a-1' }).focus())
    await userEvent.keyboard('{ArrowUp}')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('inserts a stage before any stage or at the end, and deletes an empty one', async () => {
    const onReorder = vi.fn()
    list({ onReorder })
    expect(screen.queryByRole('button', { name: 'Delete stage 1' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: '+ Insert a stage before stage 2' }))
    expect(onReorder).toHaveBeenLastCalledWith([['a-1', 'x-1'], [], ['b-1'], []])
    await userEvent.click(screen.getByRole('button', { name: '+ Add a stage at the end' }))
    expect(onReorder).toHaveBeenLastCalledWith([['a-1', 'x-1'], ['b-1'], [], []])
    await userEvent.click(screen.getByRole('button', { name: 'Delete stage 3' }))
    expect(onReorder).toHaveBeenLastCalledWith([['a-1', 'x-1'], ['b-1']])
  })

  it('without access nothing drags or edits, the reason shown; loading, empty, saving and a refused write', () => {
    const { rerender } = list({ deniedReason: 'Needs the tracker admin scope' })
    expect(screen.getAllByText('Needs the tracker admin scope').length).toBeGreaterThan(0)
    expect(row('a-1')).toHaveAttribute('draggable', 'false')
    expect(screen.getByRole('button', { name: 'Move a-1' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Delete stage 3' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '+ Add a stage at the end' })).toBeDisabled()
    rerender(<EpicPriorityList onReorder={vi.fn()} />)
    expect(screen.getByText('Loading epics…')).toBeInTheDocument()
    rerender(<EpicPriorityList entries={[]} layout={[]} onReorder={vi.fn()} />)
    expect(screen.getByText('No open epics')).toBeInTheDocument()
    const dismiss = vi.fn()
    rerender(
      <EpicPriorityList
        entries={entries}
        layout={layout}
        onReorder={vi.fn()}
        saving
        error="forbidden"
        onDismissError={dismiss}
      />,
    )
    expect(screen.getByRole('progressbar', { name: 'Saving the epic order' })).toBeInTheDocument()
    expect(screen.getByText('The epic order was not saved: forbidden')).toBeInTheDocument()
  })
})
