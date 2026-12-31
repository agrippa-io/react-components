import React, { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ErrorBoundary } from './ErrorBoundary'
import { ErrorFallback } from './ErrorFallback'

function Bomb({ explode }: { explode: boolean }) {
  if (explode) throw new Error('boom')
  return <p>fine</p>
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => vi.restoreAllMocks())

describe('ErrorBoundary', () => {
  it('renders children when nothing throws', () => {
    render(
      <ErrorBoundary>
        <Bomb explode={false} />
      </ErrorBoundary>,
    )
    expect(screen.getByText('fine')).toBeTruthy()
  })

  it('shows the default fallback, reports the error and recovers on Try again', () => {
    const onError = vi.fn()
    function Harness() {
      const [explode, setExplode] = useState(true)
      return (
        <>
          <button onClick={() => setExplode(false)}>defuse</button>
          <ErrorBoundary onError={onError}>
            <Bomb explode={explode} />
          </ErrorBoundary>
        </>
      )
    }
    render(<Harness />)
    expect(screen.getByText('Something went wrong')).toBeTruthy()
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError.mock.calls[0][0].message).toBe('boom')
    fireEvent.click(screen.getByText('defuse'))
    fireEvent.click(screen.getByText('Retry'))
    expect(screen.getByText('fine')).toBeTruthy()
  })

  it('uses a custom fallback with the error and reset', () => {
    render(
      <ErrorBoundary fallback={(e) => <p>custom {e.message}</p>}>
        <Bomb explode />
      </ErrorBoundary>,
    )
    expect(screen.getByText('custom boom')).toBeTruthy()
  })

  it('resets when a reset key changes, and not when it stays equal', () => {
    const { rerender } = render(
      <ErrorBoundary resetKeys={[1]}>
        <Bomb explode />
      </ErrorBoundary>,
    )
    rerender(
      <ErrorBoundary resetKeys={[1]}>
        <Bomb explode={false} />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert')).toBeTruthy()
    rerender(
      <ErrorBoundary resetKeys={[2]}>
        <Bomb explode={false} />
      </ErrorBoundary>,
    )
    expect(screen.getByText('fine')).toBeTruthy()
  })

  it('treats a changed key count as a change and passes showDetails on', () => {
    const { rerender } = render(
      <ErrorBoundary showDetails>
        <Bomb explode />
      </ErrorBoundary>,
    )
    expect(screen.getByTestId('error-fallback-details').textContent).toContain('boom')
    rerender(
      <ErrorBoundary resetKeys={[1]} showDetails>
        <Bomb explode={false} />
      </ErrorBoundary>,
    )
    expect(screen.getByText('fine')).toBeTruthy()
  })
})

describe('ErrorFallback', () => {
  it('shows the message, actions and a stackless error', () => {
    const error = new Error('bad')
    error.stack = undefined
    render(
      <ErrorFallback error={error} showDetails message="Oops" actions={<a href="#x">Home</a>} />,
    )
    expect(screen.getByText('Oops')).toBeTruthy()
    expect(screen.getByText('Home')).toBeTruthy()
    expect(screen.getByTestId('error-fallback-details').textContent).toBe('bad')
    expect(screen.queryByText('Retry')).toBeNull()
  })

  it('hides details by default', () => {
    render(<ErrorFallback error={new Error('bad')} />)
    expect(screen.queryByTestId('error-fallback-details')).toBeNull()
  })
})
