import React from 'react'
import { describe, expect, it } from 'vitest'
import { renderReactEmail } from './renderReactEmail'

describe('renderReactEmail', () => {
  it('renders an mjml component to html with the data as props', () => {
    const Mail = ({ name }: { name: string }) => (
      <mjml>
        <mj-body>
          <mj-section>
            <mj-column>
              <mj-text>Hello {name}</mj-text>
            </mj-column>
          </mj-section>
        </mj-body>
      </mjml>
    )

    const html = renderReactEmail(Mail, { name: 'Ada' })

    expect(html).toContain('<html')
    expect(html).toContain('Hello')
    expect(html).toContain('Ada')
  })
})
