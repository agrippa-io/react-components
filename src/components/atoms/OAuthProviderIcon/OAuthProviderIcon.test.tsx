import React from 'react'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { OAuthProviderIcon, type OAuthProvider } from './OAuthProviderIcon'

describe('OAuthProviderIcon', () => {
  it.each([
    ['google', '0 0 48 48', 4],
    ['apple', '0 0 24 24', 1],
    ['microsoft', '0 0 24 24', 4],
    ['github', '0 0 24 24', 1],
  ] as [OAuthProvider, string, number][])('draws the %s mark', (provider, viewBox, paths) => {
    const { container } = render(<OAuthProviderIcon provider={provider} />)
    const svg = container.querySelector('svg')!
    expect(svg.getAttribute('viewBox')).toBe(viewBox)
    expect(svg.querySelectorAll('path')).toHaveLength(paths)
  })

  it('passes props through', () => {
    const { container } = render(<OAuthProviderIcon provider="github" fontSize="large" />)
    expect(container.querySelector('svg')?.getAttribute('class')).toContain(
      'MuiSvgIcon-fontSizeLarge',
    )
  })
})
