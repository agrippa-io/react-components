import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DesignSystemProvider } from '../../../provider/DesignSystemProvider'
import { AppLink } from './AppLink'

describe('AppLink', () => {
  it('is a plain anchor with no provider', () => {
    render(<AppLink to="/runs">Runs</AppLink>)
    expect(screen.getByRole('link', { name: 'Runs' })).toHaveAttribute('href', '/runs')
  })

  it("uses the provider's link component", () => {
    render(
      <DesignSystemProvider linkComponent={({ to, children }) => <a href={`#${to}`}>{children}</a>}>
        <AppLink to="/runs">Runs</AppLink>
      </DesignSystemProvider>,
    )
    expect(screen.getByRole('link', { name: 'Runs' })).toHaveAttribute('href', '#/runs')
  })
})
