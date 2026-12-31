import React, { Component, type ErrorInfo, type ReactNode } from 'react'

import { ErrorFallback } from './ErrorFallback'

export interface ErrorBoundaryProps {
  children?: ReactNode
  /** Replaces the default `ErrorFallback`; gets the error and a `reset` function. */
  fallback?: (error: Error, reset: () => void) => ReactNode
  /** Called once per caught error, for reporting. The app decides where it goes. */
  onError?: (error: Error, info: ErrorInfo) => void
  /** The boundary resets when any of these change (a route, an id). */
  resetKeys?: unknown[]
  /** Passed to the default fallback. */
  showDetails?: boolean
}

interface State {
  error?: Error
}

const changed = (a: unknown[] = [], b: unknown[] = []) =>
  a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]))

/** Catches render errors below it and shows a fallback instead of a blank page. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  state: State = {}

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info)
  }

  componentDidUpdate(prev: ErrorBoundaryProps) {
    if (this.state.error && changed(prev.resetKeys, this.props.resetKeys)) this.reset()
  }

  reset = () => this.setState({ error: undefined })

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    if (this.props.fallback) return this.props.fallback(error, this.reset)
    return <ErrorFallback error={error} onReset={this.reset} showDetails={this.props.showDetails} />
  }
}
