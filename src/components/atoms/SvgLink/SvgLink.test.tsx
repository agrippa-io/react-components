import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DesignSystemProvider } from '../../../provider/DesignSystemProvider'
import { SvgLink } from './SvgLink'

describe('SvgLink', () => {
  it('renders a labelled anchor inside an svg with the default link', () => {
    render(
      <svg>
        <SvgLink to="/runs/1" label="Open run 1" className="node">
          <circle r="4" />
        </SvgLink>
      </svg>,
    )
    const a = screen.getByLabelText('Open run 1')
    expect(a).toHaveAttribute('href', '/runs/1')
    expect(a).toHaveAttribute('class', 'node')
  })

  it('goes through the provider link component', () => {
    render(
      <DesignSystemProvider
        linkComponent={({ to, children }) => <a data-routed={to}>{children}</a>}
      >
        <svg>
          <SvgLink to="/x" label="X">
            <circle r="4" />
          </SvgLink>
        </svg>
      </DesignSystemProvider>,
    )
    expect(document.querySelector('[data-routed="/x"]')).not.toBeNull()
  })
})
