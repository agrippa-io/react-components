import React from 'react'
import { screen, within } from '@testing-library/react'

import { StepRefList } from './StepRefList'
import { renderTracker } from '../shared/renderTracker'
import { buildStepRefListItem } from '../../fixtures/groupA'

describe('StepRefList', () => {
  it('lists the steps with their key as a link, title and status', () => {
    buildStepRefListItem.reset()
    const steps = [
      buildStepRefListItem({ status: 'done' }),
      buildStepRefListItem({ status: 'blocked' }),
    ]
    renderTracker(<StepRefList label="Depends on" steps={steps} className="x" />)
    const group = screen.getByRole('group', { name: 'Depends on' })
    expect(group).toHaveClass('x')
    expect(within(group).getByRole('link', { name: '1.1' })).toHaveAttribute(
      'href',
      '/steps/demo-1:1.1',
    )
    expect(within(group).getByText('Step 2')).toBeInTheDocument()
    expect(within(group).getByText('Blocked')).toBeInTheDocument()
  })

  it('renders nothing without steps', () => {
    const { container } = renderTracker(<StepRefList label="Depends on" steps={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
