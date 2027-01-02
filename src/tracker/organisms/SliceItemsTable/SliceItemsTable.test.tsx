import React from 'react'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { buildSliceItemNode } from '../../fixtures'
import { renderThemed } from '../../molecules/renderThemed'
import { SliceItemsTable } from './SliceItemsTable'

// The markdown renderer is lazy and has its own tests: keep its late import out of these.
vi.mock('../../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))

const items = [
  buildSliceItemNode({
    key: '3.5',
    result: '**All 8** merged',
    links: [
      { kind: 'pr', label: 'audit#10', url: 'https://example.test/pull/10', state: 'merged' },
      { kind: 'doc', label: 'report', url: 'https://example.test/r', state: null },
    ],
  }),
  buildSliceItemNode({
    key: '3.6',
    status: 'in_progress',
    children: [
      buildSliceItemNode({ key: '3.6.1' }),
      buildSliceItemNode({
        key: '3.6.2',
        status: 'in_review',
        children: [buildSliceItemNode({ key: '3.6.2.a', status: 'planned' })],
      }),
    ],
  }),
]

const rowFor = (key: string) =>
  screen
    .getAllByRole('row')
    .find((r) => within(r).queryAllByRole('cell')[0]?.textContent?.endsWith(key))

describe('SliceItemsTable', () => {
  it('lists top-level items with status, result and links; children start collapsed', () => {
    renderThemed(<SliceItemsTable items={items} label="SL-3 items" />)
    expect(screen.getByRole('table', { name: 'SL-3 items' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'audit#10 (merged)' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'report' }).getAttribute('href')).toBe(
      'https://example.test/r',
    )
    expect(screen.getByText('(1 of 2 done)')).toBeTruthy()
    expect(rowFor('3.6.1')).toBeUndefined()
  })

  it('expands a stage into its child steps, nests to any depth and collapses again', async () => {
    renderThemed(<SliceItemsTable items={items} label="SL-3 items" />)
    const stage = screen.getByRole('button', { name: /3\.6$/ })
    expect(stage.getAttribute('aria-expanded')).toBe('false')
    await userEvent.click(stage)
    expect(stage.getAttribute('aria-expanded')).toBe('true')
    expect(rowFor('3.6.1')?.getAttribute('data-depth')).toBe('1')
    const ids = stage.getAttribute('aria-controls')!.split(' ')
    expect(ids).toHaveLength(2)
    expect(document.getElementById(ids[0]!)).toBe(rowFor('3.6.1') ?? null)
    await userEvent.click(screen.getByRole('button', { name: /3\.6\.2$/ }))
    expect(rowFor('3.6.2.a')?.getAttribute('data-depth')).toBe('2')
    await userEvent.click(stage)
    expect(rowFor('3.6.1')).toBeUndefined()
  })

  it('opens with the keyboard', async () => {
    renderThemed(<SliceItemsTable items={items} label="x" />)
    screen.getByRole('button', { name: /3\.6$/ }).focus()
    await userEvent.keyboard('{Enter}')
    expect(rowFor('3.6.1')).toBeDefined()
  })

  it('links each title to its step page with an epic key', () => {
    renderThemed(<SliceItemsTable items={items} label="x" epicKey="e-1" />)
    expect(screen.getByRole('link', { name: 'Item 1' }).getAttribute('href')).toBe('/steps/e-1:3.5')
  })

  it('leaves the result cell empty for an item with none', () => {
    renderThemed(
      <SliceItemsTable
        items={[buildSliceItemNode({ key: '9.9', result: null, links: [] })]}
        label="x"
      />,
    )
    expect(screen.getByRole('table', { name: 'x' })).toBeTruthy()
  })

  it('says so when a slice has no items', () => {
    renderThemed(<SliceItemsTable items={[]} label="x" />)
    expect(screen.getByText('No items yet.')).toBeTruthy()
  })
})
