import { describe, expect, it } from 'vitest'
import * as icons from './index'

describe('icons subpath entry', () => {
  it('exports the credit card logo and the inline icons', () => {
    expect(Object.keys(icons)).toEqual(
      expect.arrayContaining(['IconCreditCardLogo', 'CloseIcon', 'MenuIcon', 'SearchIcon']),
    )
  })
})
