import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ExternalLink, isHttpUrl } from './ExternalLink'

describe('ExternalLink', () => {
  it('opens an http(s) URL in a new tab', () => {
    render(<ExternalLink href="https://example.com/pr/1">PR 1</ExternalLink>)
    const a = screen.getByRole('link', { name: 'PR 1' })
    expect(a).toHaveAttribute('href', 'https://example.com/pr/1')
    expect(a).toHaveAttribute('target', '_blank')
    expect(a).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it.each(['javascript:alert(1)', 'data:text/html,x', '/relative', '', null, undefined])(
    'shows %s as text, never as an href',
    (href) => {
      render(<ExternalLink href={href}>text</ExternalLink>)
      expect(screen.queryByRole('link')).toBeNull()
      expect(screen.getByText('text')).toHaveAttribute('data-unsafe-url')
    },
  )

  it('isHttpUrl accepts only absolute http(s)', () => {
    expect(isHttpUrl('HTTP://x.io')).toBe(true)
    expect(isHttpUrl('ftp://x.io')).toBe(false)
  })
})
