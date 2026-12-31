import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  it('is determinate with a value', () => {
    render(<ProgressBar value={40} label="Upload" valueText="40%" height={6} />)
    const bar = screen.getByRole('progressbar', { name: 'Upload' })
    expect(bar.getAttribute('aria-valuenow')).toBe('40')
    expect(bar.getAttribute('aria-valuetext')).toBe('40%')
  })
  it('is indeterminate without a value and takes sx array', () => {
    render(<ProgressBar sx={[{ mt: 1 }]} />)
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBeNull()
  })
  it('takes a single sx', () => {
    render(<ProgressBar value={1} sx={{ mt: 1 }} />)
    expect(screen.getByRole('progressbar')).toBeTruthy()
  })
})
