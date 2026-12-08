import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'

import { UsageTile } from './UsageTile'

describe('UsageTile', () => {
  it('shows the value against the limit with a status chip and its source', () => {
    const { container } = render(
      <UsageTile
        label="Input tokens"
        value="8600000"
        limit="10000000"
        unit="tokens"
        source="Override"
        limitKind="hard"
        caption="This month"
      />,
    )
    expect(screen.getByRole('heading', { name: 'Input tokens' })).toBeInTheDocument()
    expect(screen.getByText('8.6M')).toHaveAttribute('title', '8,600,000')
    expect(screen.getByText('Near limit')).toBeInTheDocument()
    expect(screen.getByText('This month')).toBeInTheDocument()
    expect(screen.getByText('Limit from Override · hard')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Input tokens quota' })).toHaveAttribute(
      'aria-valuenow',
      '86',
    )
    expect(container.firstChild).toHaveAttribute('data-status', 'warning')
  })

  it('shows the value alone for a meter with no quota', () => {
    render(<UsageTile label="Messages" value={61000} unit="messages" source="Plan" />)
    expect(screen.getByText('61K')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByText(/Limit from/)).not.toBeInTheDocument()
    expect(screen.queryByText('No limit')).not.toBeInTheDocument()
  })

  it('shows over limit, and the reported status', () => {
    const { rerender } = render(<UsageTile label="Output tokens" value={2140000} limit={2000000} />)
    expect(screen.getByText('Over limit')).toBeInTheDocument()
    rerender(<UsageTile label="Output tokens" value={1} limit={2000000} status="warning" />)
    expect(screen.getByText('Near limit')).toBeInTheDocument()
    rerender(<UsageTile label="Output tokens" value={1} limit={2000000} source="Plan" />)
    expect(screen.getByText('Within limit')).toBeInTheDocument()
    expect(screen.getByText('Limit from Plan')).toBeInTheDocument()
  })

  it('shows a loading skeleton and an error in place of the value', () => {
    const { container, rerender } = render(
      <UsageTile label="API requests" value={0} limit={10} loading />,
    )
    expect(screen.getByLabelText('API requests: loading')).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(container.firstChild).not.toHaveAttribute('data-status')
    rerender(
      <UsageTile label="API requests" value={0} limit={10} error="Usage could not be read" />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Usage could not be read')
    expect(screen.queryByText('Within limit')).not.toBeInTheDocument()
  })

  it('is a button when it has onClick', () => {
    const onClick = vi.fn()
    render(<UsageTile label="API requests" value={5} onClick={onClick} />)
    fireEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
