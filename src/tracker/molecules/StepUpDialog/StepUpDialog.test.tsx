import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'

import { StepUpDialog } from './StepUpDialog'
import { buildStepUpDialogProps } from '../../fixtures/groupC'

describe('StepUpDialog', () => {
  it('says why, names the terminal, and signs in or cancels', () => {
    const onSignIn = vi.fn()
    const onCancel = vi.fn()
    render(
      <StepUpDialog
        {...buildStepUpDialogProps({
          open: true,
          terminal: 'Shell',
          again: false,
          onSignIn,
          onCancel,
        })}
      />,
    )
    expect(
      screen.getByRole('dialog', { name: 'Sign in again to open the terminal' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/the Shell terminal needs a sign-in within the last 10 minutes/),
    ).toBeInTheDocument()
    expect(screen.queryByText(/still doesn't see a recent sign-in/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in again' }))
    expect(onSignIn).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it("says so when the last sign-in still wasn't recent enough", () => {
    render(
      <StepUpDialog open again terminal="Claude Code" onSignIn={() => {}} onCancel={() => {}} />,
    )
    expect(screen.getByText(/still doesn't see a recent sign-in/)).toBeInTheDocument()
  })

  it('renders nothing while closed', () => {
    render(<StepUpDialog open={false} terminal="Shell" onSignIn={() => {}} onCancel={() => {}} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
