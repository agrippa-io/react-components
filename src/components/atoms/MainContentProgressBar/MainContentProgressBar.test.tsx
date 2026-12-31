import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MainContentProgressBar } from './MainContentProgressBar'

describe('MainContentProgressBar', () => {
  it('is indeterminate without a value', () => {
    render(<MainContentProgressBar />)
    expect(
      screen.getByRole('progressbar', { name: 'Loading page' }).getAttribute('aria-valuenow'),
    ).toBeNull()
  })
  it('is determinate with a value', () => {
    render(<MainContentProgressBar value={30} label="Signing in" />)
    expect(
      screen.getByRole('progressbar', { name: 'Signing in' }).getAttribute('aria-valuenow'),
    ).toBe('30')
  })
})
