import { describe, expect, it } from 'vitest'
import React from 'react'
import { render } from '@testing-library/react'

import { DashboardTemplate } from './DashboardTemplate'

describe('DashboardTemplate', () => {
  it('renders the header and each panel', () => {
    const { container } = render(
      <DashboardTemplate header={<h1>H</h1>}>
        <div>a</div>
        <div>b</div>
      </DashboardTemplate>,
    )
    expect(container.textContent).toBe('Hab')
  })

  it.each([1, 2, 4] as const)('accepts %i columns', (columns) => {
    const { container } = render(
      <DashboardTemplate header={<h1>H</h1>} columns={columns}>
        <div>a</div>
      </DashboardTemplate>,
    )
    expect(container.querySelector('[data-slot="panels"]')).not.toBeNull()
  })
})
