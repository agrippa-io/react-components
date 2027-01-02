import React from 'react'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { buildEpicCardItem } from '../../fixtures'
import { renderThemed } from '../../molecules/renderThemed'
import { EpicList } from './EpicList'
import { summariseEpics } from './summarise'

// The markdown renderer is lazy and has its own tests: keep its late import out of these.
vi.mock('../../../components/molecules/InlineMarkdown', () => ({
  InlineMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}))

describe('EpicList', () => {
  it('lists active work first, then by key, under a one-line count', () => {
    renderThemed(
      <EpicList
        epics={[
          buildEpicCardItem({ key: 'b', title: 'B', status: 'done' }),
          buildEpicCardItem({ key: 'z', title: 'Z', status: 'in_progress' }),
          buildEpicCardItem({ key: 'a', title: 'A', status: 'in_progress' }),
        ]}
      />,
    )
    expect(screen.getByText('3 epics · 2 in progress · 1 done')).toBeTruthy()
    const titles = screen.getAllByRole('article').map((a) => a.textContent?.slice(0, 1))
    expect(titles).toEqual(['A', 'Z', 'B'])
  })

  it('says how to import one when there are none', () => {
    renderThemed(<EpicList epics={[]} />)
    expect(screen.getByText(/No epics yet/)).toBeTruthy()
  })

  it('summarises the singular', () => {
    expect(summariseEpics([{ status: 'blocked' }])).toBe('1 epic · 1 blocked')
  })
})
