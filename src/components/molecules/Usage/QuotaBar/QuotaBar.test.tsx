import React from 'react'
import { render, screen } from '@testing-library/react'

import { QuotaBar } from './QuotaBar'

const bar = () => screen.getByRole('progressbar')

describe('QuotaBar', () => {
  it('shows used of limit and the share, green below the warning share', () => {
    const { container } = render(
      <QuotaBar used="420000" limit="1000000" unit="request" label="API requests" />,
    )
    expect(screen.getByText('API requests')).toBeInTheDocument()
    expect(screen.getByText('420K of 1M requests · 42%')).toBeInTheDocument()
    expect(bar()).toHaveAttribute('aria-valuenow', '42')
    expect(bar()).toHaveAttribute('aria-label', 'API requests')
    expect(container.firstChild).toHaveAttribute('data-status', 'ok')
  })

  it('turns warning from 80% and caps the bar at 100% when exceeded', () => {
    const { container, rerender } = render(<QuotaBar used={860} limit={1000} />)
    expect(container.firstChild).toHaveAttribute('data-status', 'warning')
    rerender(<QuotaBar used={1075} limit={1000} limitKind="hard" />)
    expect(container.firstChild).toHaveAttribute('data-status', 'exceeded')
    expect(bar()).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('Limit reached: new use is refused')).toBeInTheDocument()
    rerender(<QuotaBar used={1075} limit={1000} limitKind="soft" />)
    expect(screen.getByText('Over the limit')).toBeInTheDocument()
  })

  it('takes the status the service reported over its own', () => {
    const { container } = render(<QuotaBar used={10} limit={1000} status="exceeded" />)
    expect(container.firstChild).toHaveAttribute('data-status', 'exceeded')
  })

  it('shows a meter with no limit, and a zero limit', () => {
    const { container, rerender } = render(<QuotaBar used={5} unit="token" />)
    expect(screen.getByText('5 tokens · no limit')).toBeInTheDocument()
    expect(container.firstChild).toHaveAttribute('data-status', 'unlimited')
    expect(bar()).toHaveAttribute('aria-label', 'Quota used')
    rerender(<QuotaBar used={3} limit={0} />)
    expect(container.firstChild).toHaveAttribute('data-status', 'exceeded')
    expect(bar()).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('3 of 0')).toBeInTheDocument()
    rerender(<QuotaBar used={0} limit={0} />)
    expect(bar()).toHaveAttribute('aria-valuenow', '0')
  })

  it('can hide the label and the values', () => {
    render(<QuotaBar used={1} limit={2} label="Hidden" showLabel={false} showValues={false} />)
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument()
    expect(screen.queryByText(/of 2/)).not.toBeInTheDocument()
    expect(bar()).toHaveAttribute('aria-label', 'Hidden')
  })
})
