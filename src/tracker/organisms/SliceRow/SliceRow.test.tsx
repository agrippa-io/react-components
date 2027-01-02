import React from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { buildSliceRowItem } from '../../fixtures'
import { renderThemed } from '../../molecules/renderThemed'
import { SliceRow } from './SliceRow'

// The markdown renderer is lazy and has its own tests: keep its late import out of these.
vi.mock('../../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))

const inTable = (ui: React.ReactElement) =>
  renderThemed(
    <table>
      <tbody>{ui}</tbody>
    </table>,
  )

describe('SliceRow', () => {
  it('is a plain row with no items and nothing extra, and shows the status', () => {
    inTable(<SliceRow slice={buildSliceRowItem({ items: [] })} showClosed={false} />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('In progress')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('shows the closing date of a closed slice, and the status when it has none', () => {
    const { unmount } = inTable(
      <SliceRow slice={buildSliceRowItem({ status: 'done', closedOn: '2026-01-10' })} showClosed />,
    )
    expect(screen.getByText('2026-01-10')).toBeTruthy()
    unmount()
    inTable(<SliceRow slice={buildSliceRowItem({ status: 'done', closedOn: null })} showClosed />)
    expect(screen.getByText('Done')).toBeTruthy()
  })

  it('expands to its items and the extra, and links to the stage page', async () => {
    inTable(
      <SliceRow
        slice={buildSliceRowItem({ key: '01' })}
        showClosed={false}
        epicKey="e-1"
        extra={<p>Extra</p>}
      />,
    )
    expect(screen.getByRole('link', { name: 'Open stage 01' }).getAttribute('href')).toBe(
      '/stages/e-1:01',
    )
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('table', { name: '01 items' })).toBeTruthy()
    expect(screen.getByText('Extra')).toBeTruthy()
  })

  it('expands on extra alone', async () => {
    inTable(
      <SliceRow slice={buildSliceRowItem({ items: [] })} showClosed={false} extra={<p>Extra</p>} />,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByText('Extra')).toBeTruthy()
  })
})
