import React, { type ReactNode } from 'react'

import { EmptyState, type EmptyStateProps } from '../EmptyState'
import { ErrorState } from '../ErrorState'
import { ForbiddenState } from '../ForbiddenState'
import { LoadingState } from '../LoadingState'

export type QueryStatus = 'pending' | 'error' | 'success'

export interface QueryStateProps {
  /** The status of the request, as a query library reports it. */
  status: QueryStatus
  /** The error when `status` is `error`: a 403 renders the forbidden state. */
  error?: unknown
  /** Shown instead of `children` on success when true. */
  empty?: boolean
  /** The empty state; the title and description of "nothing here". */
  emptyProps?: EmptyStateProps
  /** Who may see this, for the forbidden state. */
  requirement?: string
  onRetry?: () => void
  dense?: boolean
  /** Rendered on success when not empty. */
  children?: ReactNode
}

const isForbidden = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') return false
  const e = error as { status?: unknown; statusCode?: unknown; response?: { status?: unknown } }
  return e.status === 403 || e.statusCode === 403 || e.response?.status === 403
}

const messageOf = (error: unknown): string | undefined =>
  error instanceof Error && error.message ? error.message : undefined

/**
 * One place for loading, error, forbidden, empty and content. It takes the
 * status and error as props, not a query, so it fits any data library.
 */
export function QueryState({
  status,
  error,
  empty = false,
  emptyProps,
  requirement,
  onRetry,
  dense,
  children,
}: QueryStateProps) {
  if (status === 'pending') return <LoadingState dense={dense} />
  if (status === 'error') {
    if (isForbidden(error)) return <ForbiddenState requirement={requirement} dense={dense} />
    return <ErrorState message={messageOf(error)} onRetry={onRetry} dense={dense} />
  }
  if (empty) return <EmptyState title="Nothing here yet" dense={dense} {...emptyProps} />
  return <>{children}</>
}
