import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LiveDot } from './LiveDot'

describe('LiveDot', () => {
  it('is live by default', () => {
    render(<LiveDot />)
    expect(screen.getByRole('img', { name: 'Live' }).getAttribute('data-status')).toBe('live')
  })
  it('is idle when not live, with a tone, label and sx array', () => {
    render(<LiveDot live={false} tone="error" label="Offline" sx={[{ ml: 1 }]} />)
    expect(screen.getByRole('img', { name: 'Offline' }).getAttribute('data-status')).toBe('idle')
  })
})
