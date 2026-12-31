import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { EmptyState, ErrorState, ForbiddenState, LoadingState, QueryState } from './index'

describe('EmptyState', () => {
  it('renders title, description and action', () => {
    const onClick = vi.fn()
    render(
      <EmptyState
        title="No keys"
        description="Create one"
        icon={<svg data-testid="i" />}
        action={{ label: 'Create', onClick }}
      />,
    )
    expect(screen.getByText('No keys')).toBeTruthy()
    expect(screen.getByText('Create one')).toBeTruthy()
    expect(screen.getByTestId('i')).toBeTruthy()
    fireEvent.click(screen.getByText('Create'))
    expect(onClick).toHaveBeenCalled()
  })

  it('is dense and carries its ui id', () => {
    const { container } = render(<EmptyState title="x" dense ui="keys-empty" />)
    expect(container.querySelector('[data-ui="keys-empty"]')).toBeTruthy()
  })
})

describe('ErrorState', () => {
  it('shows defaults and retries', () => {
    const onRetry = vi.fn()
    render(<ErrorState onRetry={onRetry} />)
    expect(screen.getByText('Couldn’t load this')).toBeTruthy()
    fireEvent.click(screen.getByText('Retry'))
    expect(onRetry).toHaveBeenCalled()
  })

  it('has no retry button without onRetry', () => {
    render(<ErrorState message="boom" dense />)
    expect(screen.getByText('boom')).toBeTruthy()
    expect(screen.queryByText('Retry')).toBeNull()
  })
})

describe('ForbiddenState', () => {
  it('names the requirement', () => {
    render(<ForbiddenState requirement="a platform admin" />)
    expect(screen.getByText(/Only a platform admin can open it/)).toBeTruthy()
  })

  it('has a generic text', () => {
    render(<ForbiddenState dense />)
    expect(screen.getByText(/Your role doesn’t allow this/)).toBeTruthy()
  })
})

describe('LoadingState', () => {
  it('shows a spinner with its label', () => {
    render(<LoadingState label="Loading keys" />)
    expect(screen.getByRole('status').getAttribute('aria-label')).toBe('Loading keys')
  })

  it('shows skeleton rows', () => {
    render(<LoadingState variant="skeleton" rows={4} dense />)
    expect(screen.getByTestId('loading-skeleton').children).toHaveLength(4)
  })

  it('shows three skeleton rows by default', () => {
    render(<LoadingState variant="skeleton" />)
    expect(screen.getByTestId('loading-skeleton').children).toHaveLength(3)
  })
})

describe('QueryState', () => {
  it('pending shows loading', () => {
    render(<QueryState status="pending">content</QueryState>)
    expect(screen.getByRole('status')).toBeTruthy()
    expect(screen.queryByText('content')).toBeNull()
  })

  it('error shows the message and retries', () => {
    const onRetry = vi.fn()
    render(
      <QueryState status="error" error={new Error('nope')} onRetry={onRetry}>
        content
      </QueryState>,
    )
    expect(screen.getByText('nope')).toBeTruthy()
    fireEvent.click(screen.getByText('Retry'))
    expect(onRetry).toHaveBeenCalled()
  })

  it.each([{ status: 403 }, { statusCode: 403 }, { response: { status: 403 } }])(
    'a 403 (%j) shows forbidden',
    (error) => {
      render(
        <QueryState status="error" error={error} requirement="an owner">
          content
        </QueryState>,
      )
      expect(screen.getByText(/Only an owner can open it/)).toBeTruthy()
    },
  )

  it('a non-error value falls back to the default message', () => {
    render(<QueryState status="error" error="x" />)
    expect(screen.getByText(/Something went wrong/)).toBeTruthy()
  })

  it('success and empty show the empty state', () => {
    render(
      <QueryState status="success" empty emptyProps={{ title: 'No runs' }}>
        content
      </QueryState>,
    )
    expect(screen.getByText('No runs')).toBeTruthy()
  })

  it('success shows its children, and the default empty title', () => {
    const { rerender } = render(<QueryState status="success">content</QueryState>)
    expect(screen.getByText('content')).toBeTruthy()
    rerender(<QueryState status="success" empty />)
    expect(screen.getByText('Nothing here yet')).toBeTruthy()
  })
})

describe('shared props', () => {
  const cases: [string, (p: object) => React.ReactElement, string][] = [
    ['EmptyState', (p) => <EmptyState title="t" {...p} />, 'empty-state'],
    ['ErrorState', (p) => <ErrorState {...p} />, 'error-state'],
    ['ForbiddenState', (p) => <ForbiddenState {...p} />, 'forbidden-state'],
    ['LoadingState', (p) => <LoadingState {...p} />, 'loading-state'],
  ]
  it.each(cases)('%s takes ui, className, an sx object or array, and dense', (_n, make, id) => {
    const a = render(make({}))
    expect(a.container.querySelector(`[data-ui="${id}"]`)).toBeTruthy()
    a.unmount()
    const b = render(make({ ui: 'x', className: 'c', sx: { mt: 1 }, dense: true }))
    expect(b.container.querySelector('[data-ui="x"].c')).toBeTruthy()
    b.unmount()
    const c = render(make({ sx: [{ mt: 1 }, { mb: 1 }] }))
    expect(c.container.querySelector(`[data-ui="${id}"]`)).toBeTruthy()
  })
})
