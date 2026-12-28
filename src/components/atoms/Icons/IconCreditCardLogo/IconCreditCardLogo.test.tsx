import React from 'react'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { IconCreditCardLogo } from './IconCreditCardLogo'

describe('IconCreditCardLogo', () => {
  it('draws the logo for a company and style at the given size', () => {
    const { container } = render(
      <IconCreditCardLogo iconStyle="flat" company="visa" height={20} width={30} />,
    )

    const svg = container.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg?.getAttribute('height')).toBe('20')
    expect(svg?.getAttribute('width')).toBe('30')
  })

  it('defaults the size', () => {
    const { container } = render(<IconCreditCardLogo iconStyle="mono" company="amex" />)

    expect(container.querySelector('svg')?.getAttribute('height')).toBe('45')
  })

  it('draws nothing for a company the style has no logo for', () => {
    const { container } = render(<IconCreditCardLogo iconStyle="flat" company={'nope' as never} />)

    expect(container).toBeEmptyDOMElement()
  })
})
