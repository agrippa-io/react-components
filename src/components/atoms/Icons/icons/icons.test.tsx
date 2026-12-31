import React from 'react'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CloseIcon, MenuIcon, SearchIcon } from './icons'

describe('icons', () => {
  it.each([
    ['close', CloseIcon, '18'],
    ['menu', MenuIcon, '20'],
    ['search', SearchIcon, '16'],
  ])('%s draws a hidden svg at its default size', (_n, Icon, size) => {
    const { container } = render(<Icon />)
    const svg = container.querySelector('svg')!
    expect(svg.getAttribute('width')).toBe(size)
    expect(svg.getAttribute('aria-hidden')).toBe('true')
    expect(svg.getAttribute('stroke')).toBe('currentColor')
  })

  it('takes a size and passes the rest through', () => {
    const { container } = render(<SearchIcon size={24} className="x" />)
    const svg = container.querySelector('svg')!
    expect(svg.getAttribute('height')).toBe('24')
    expect(svg.getAttribute('class')).toBe('x')
  })
})
