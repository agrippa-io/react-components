import React from 'react'
import { render, screen } from '@testing-library/react'

import { InlineAlert } from './InlineAlert'

describe('InlineAlert', () => {
  it('shows severity, title, message and action', () => {
    const { container } = render(
      <InlineAlert severity="error" title="Failed" action={<button>Retry</button>}>
        Could not load
      </InlineAlert>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('FailedCould not load')
    expect(screen.getByText('Failed')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    expect(container.querySelector('.MuiAlert-standardError')).not.toBeNull()
    expect(container.querySelector('[data-ui="inline-alert"]')).not.toBeNull()
  })

  it('defaults to info with no title', () => {
    const { container } = render(<InlineAlert role="status">Note</InlineAlert>)
    expect(screen.getByRole('status')).toHaveTextContent('Note')
    expect(container.querySelector('.MuiAlertTitle-root')).toBeNull()
    expect(container.querySelector('.MuiAlert-standardInfo')).not.toBeNull()
  })
})
