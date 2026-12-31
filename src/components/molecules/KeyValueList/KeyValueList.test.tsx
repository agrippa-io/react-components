import React from 'react'
import { render, screen } from '@testing-library/react'

import { KeyValueList } from './KeyValueList'

describe('KeyValueList', () => {
  it('renders terms and descriptions', () => {
    const { container } = render(
      <KeyValueList
        items={[
          { label: 'Owner', value: 'platform' },
          { label: 'Port', value: 4503 },
        ]}
      />,
    )
    expect(container.querySelectorAll('dt')).toHaveLength(2)
    expect(screen.getByText('platform').tagName).toBe('DD')
    expect(screen.getByText('4503')).toBeTruthy()
  })

  it('shows the placeholder for empty values, with a numeric label width', () => {
    render(
      <KeyValueList
        labelWidth={80}
        empty="n/a"
        items={[
          { label: 'A', value: '' },
          { label: 'B', value: null },
        ]}
      />,
    )
    expect(screen.getAllByText('n/a')).toHaveLength(2)
  })

  it('defaults the placeholder', () => {
    render(<KeyValueList items={[{ label: 'A', value: undefined }]} />)
    expect(screen.getByText('—')).toBeTruthy()
  })

  it('accepts sx as an object or an array', () => {
    const { container, rerender } = render(<KeyValueList items={[]} sx={{ p: 1 }} />)
    expect(container.firstChild).toBeTruthy()
    rerender(<KeyValueList items={[]} sx={[{ p: 1 }]} />)
    expect(container.firstChild).toBeTruthy()
  })
})
