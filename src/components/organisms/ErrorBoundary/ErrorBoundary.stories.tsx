import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { ErrorBoundary } from './ErrorBoundary'
import { ErrorFallback } from './ErrorFallback'

function Bomb(): React.ReactElement {
  throw new Error('Fixture render error')
}

const meta: Meta<typeof ErrorBoundary> = {
  title: 'Organisms/Generic/ErrorBoundary',
  component: ErrorBoundary,
}
export default meta

type Story = StoryObj<typeof ErrorBoundary>

export const Default: Story = {
  render: () => (
    <ErrorBoundary onError={() => undefined}>
      <Bomb />
    </ErrorBoundary>
  ),
}

export const Error: Story = {
  render: () => (
    <ErrorFallback error={new globalThis.Error('Fixture error')} onReset={() => undefined} />
  ),
}

export const WithDetails: Story = {
  render: () => (
    <ErrorFallback
      error={new globalThis.Error('Fixture error')}
      showDetails
      onReset={() => undefined}
    />
  ),
}
