import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Spinner } from './Spinner'

describe('Spinner', () => {
  it('has a default name and size', () => {
    render(<Spinner />)
    expect(screen.getByRole('progressbar', { name: 'Loading' }).style.width).toBe('24px')
  })
  it('takes a label and size', () => {
    render(<Spinner label="Saving" size={12} />)
    expect(screen.getByRole('progressbar', { name: 'Saving' }).style.width).toBe('12px')
  })
})
