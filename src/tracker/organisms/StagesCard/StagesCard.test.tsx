import React from 'react'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { buildFollowUpItem, buildSliceRowItem, buildSliceItemNode } from '../../fixtures'
import { renderThemed } from '../../molecules/renderThemed'
import { placeFollowUps } from './placeFollowUps'
import { StagesCard } from './StagesCard'

// The markdown renderer is lazy and has its own tests: keep its late import out of these.
vi.mock('../../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))

const stage = (key: string, item: string) =>
  buildSliceRowItem({ key, title: `Title ${key}`, items: [buildSliceItemNode({ key: item })] })
const note = (id: string, status: 'open' | 'carried' | 'done', itemKey: string | null = null) =>
  buildFollowUpItem({ id, text: `Note ${id}`, status, itemKey })
const groups = (idle: ReturnType<typeof stage>[]) => ({
  blocked: [],
  active: [],
  idle,
  followUp: [],
  completed: [],
})

describe('StagesCard', () => {
  it('counts the follow-ups raised on each stage, and the done notes', () => {
    const stages = groups([stage('01', '1.1'), stage('02', '2.1')])
    const open = [note('a', 'open', '1.1'), note('b', 'open', '2.1'), note('c', 'open', '2.1')]
    const { unmount } = renderThemed(
      <StagesCard groups={stages} epicKey="e-1" followUps={[...open, note('d', 'done')]} />,
    )
    expect(screen.getByText(/· 1 follow-up$/)).toBeTruthy()
    expect(screen.getByText(/· 2 follow-ups$/)).toBeTruthy()
    expect(screen.getByText('1 follow-up note done')).toBeTruthy()
    unmount()
    renderThemed(
      <StagesCard
        groups={stages}
        epicKey="e-1"
        followUps={[note('d', 'done'), note('e', 'done')]}
      />,
    )
    expect(screen.getByText('2 follow-up notes done')).toBeTruthy()
    expect(screen.queryByText(/· \d follow-up/)).toBeNull()
  })

  it('says what each empty group holds', () => {
    renderThemed(<StagesCard groups={groups([])} epicKey="e-1" followUps={[]} />)
    expect(screen.getByText('Nothing is blocked.')).toBeTruthy()
    expect(screen.getByText('No idle stages.')).toBeTruthy()
    expect(screen.getByText('No follow-ups.')).toBeTruthy()
    expect(screen.getByText('No stages completed yet.')).toBeTruthy()
  })

  it('shows the closing date of a completed stage and links to its page', () => {
    renderThemed(
      <StagesCard
        groups={{
          ...groups([]),
          completed: [buildSliceRowItem({ key: '03', status: 'done', closedOn: '2026-01-10' })],
        }}
        epicKey="e-1"
        followUps={[]}
      />,
    )
    expect(screen.getByText('2026-01-10')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open stage 03' }).getAttribute('href')).toBe(
      '/stages/e-1:03',
    )
  })

  it('lists notes on the epic itself, and where a carried note went', async () => {
    renderThemed(
      <StagesCard
        groups={groups([stage('01', '1.1')])}
        epicKey="e-1"
        followUps={[note('a', 'open'), { ...note('b', 'carried'), carriedTo: 'other-1/02' }]}
      />,
    )
    const follow = within(screen.getByRole('rowgroup', { name: 'Follow up' }))
    expect(follow.getByText('Note a')).toBeTruthy()
    expect(follow.getByRole('link', { name: 'other-1' }).getAttribute('href')).toBe(
      '/epics/other-1',
    )
    expect(follow.getByText('(02)')).toBeTruthy()
  })

  it('expands a stage to its items and its notes', async () => {
    renderThemed(
      <StagesCard
        groups={groups([stage('01', '1.1')])}
        epicKey="e-1"
        followUps={[note('a', 'open', '1.1')]}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /01/ }))
    expect(screen.getByRole('table', { name: '01 items' })).toBeTruthy()
    expect(screen.getByRole('table', { name: '01 follow-ups' })).toBeTruthy()
  })
})

describe('placeFollowUps', () => {
  it('files notes under the stage of their step, open before carried, and counts done', () => {
    const placed = placeFollowUps(
      [stage('01', '1.1')],
      [
        note('c', 'carried', '1.1'),
        note('o', 'open', '1.1'),
        note('x', 'open', '9.9'),
        note('d', 'done', '1.1'),
      ],
    )
    expect(placed.bySlice['01']?.map((f) => f.id)).toEqual(['o', 'c'])
    expect(placed.epic.map((f) => f.id)).toEqual(['x'])
    expect(placed.done).toBe(1)
  })
})
