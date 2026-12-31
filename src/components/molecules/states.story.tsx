import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { ForbiddenState } from './ForbiddenState'
import { LoadingState } from './LoadingState'
import { QueryState } from './QueryState'

const meta: Meta = { title: 'Molecules/States' }
export default meta

export const Default: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 640 }}>
      <EmptyState
        title="No API keys"
        description="Create a key to call the platform from a script."
        action={{ label: 'Create key', onClick: () => undefined }}
      />
      <EmptyState title="Nothing here" dense />
      <ErrorState onRetry={() => undefined} />
      <ForbiddenState requirement="a platform admin" />
      <LoadingState />
      <LoadingState variant="skeleton" />
    </div>
  ),
}

export const Query: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 640 }}>
      <QueryState status="pending" />
      <QueryState
        status="error"
        error={new Error('The request failed')}
        onRetry={() => undefined}
      />
      <QueryState status="error" error={{ status: 403 }} requirement="an owner" />
      <QueryState status="success" empty emptyProps={{ title: 'No runs yet' }} />
      <QueryState status="success">Loaded content</QueryState>
    </div>
  ),
}
