import { describe, expect, it } from 'vitest'
import React from 'react'
import { render } from '@testing-library/react'

import { DetailPageTemplate } from './DetailPageTemplate'

describe('DetailPageTemplate', () => {
  it('renders every slot in order', () => {
    const { container } = render(
      <DetailPageTemplate
        header={<h1>H</h1>}
        top={<div>1</div>}
        main={<div>M</div>}
        aside={<div>A</div>}
        bottom={<div>B</div>}
      />,
    )
    expect(container.textContent).toBe('H1MAB')
    expect(container.querySelector('[data-slot="aside"]')).not.toBeNull()
  })

  it('omits the optional slots', () => {
    const { container } = render(<DetailPageTemplate header={<h1>H</h1>} main={<div>M</div>} />)
    for (const s of ['top', 'aside', 'bottom'])
      expect(container.querySelector(`[data-slot="${s}"]`)).toBeNull()
  })
})
