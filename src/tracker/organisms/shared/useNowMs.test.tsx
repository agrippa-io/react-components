import React from 'react'
import { render, screen } from '@testing-library/react'

import { useNowMs } from './useNowMs'
import { DesignSystemProvider } from '../../../provider/DesignSystemProvider'

const Probe = ({ now }: { now?: string }) => <span>{useNowMs(now)}</span>

describe('useNowMs', () => {
  it('takes the time it is given', () => {
    render(<Probe now="2026-01-15T12:00:00Z" />)
    expect(screen.getByText(String(Date.parse('2026-01-15T12:00:00Z')))).toBeInTheDocument()
  })

  it('else reads the provider clock', () => {
    render(
      <DesignSystemProvider now={() => new Date('2026-01-16T00:00:00Z')}>
        <Probe />
      </DesignSystemProvider>,
    )
    expect(screen.getByText(String(Date.parse('2026-01-16T00:00:00Z')))).toBeInTheDocument()
  })
})
