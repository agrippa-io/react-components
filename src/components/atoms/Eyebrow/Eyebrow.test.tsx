import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Eyebrow } from './Eyebrow'

describe('Eyebrow', () => {
  it('renders its text as an overline block', () => {
    render(<Eyebrow>Epic report</Eyebrow>)
    expect(screen.getByText('Epic report').tagName).toBe('DIV')
  })
})
