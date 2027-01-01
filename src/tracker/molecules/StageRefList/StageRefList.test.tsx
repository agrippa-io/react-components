import React from 'react'
import { screen, within } from '@testing-library/react'

import { StageRefList } from './StageRefList'
import { renderTracker } from '../shared/renderTracker'
import { buildStageRefListItem } from '../../fixtures/groupA'

describe('StageRefList', () => {
  it('lists the stages with their key as a link, title and status', () => {
    buildStageRefListItem.reset()
    const stages = [
      buildStageRefListItem({ status: 'done' }),
      buildStageRefListItem({ status: 'blocked' }),
    ]
    renderTracker(<StageRefList label="Depends on" stages={stages} className="x" />)
    const group = screen.getByRole('group', { name: 'Depends on' })
    expect(group).toHaveClass('x')
    expect(within(group).getByRole('link', { name: '01' })).toHaveAttribute(
      'href',
      '/stages/demo-1:01',
    )
    expect(within(group).getByText('Stage 2')).toBeInTheDocument()
    expect(within(group).getByText('Blocked')).toBeInTheDocument()
  })

  it('renders nothing without stages', () => {
    const { container } = renderTracker(<StageRefList label="Depends on" stages={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
