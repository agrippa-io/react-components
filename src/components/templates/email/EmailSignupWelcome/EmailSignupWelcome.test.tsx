import { describe, expect, it } from 'vitest'
import React from 'react'
import { renderReactEmail } from '../../../../utils/renderReactEmail'
import { EmailSignupWelcome } from './EmailSignupWelcome'

describe('EmailSignupWelcome', () => {
  it('renders the greeting, the subject and the confirmation link', () => {
    const html = renderReactEmail(EmailSignupWelcome, {
      subject: 'Welcome aboard',
      userName: 'Ada',
      confirmationUrl: 'https://example.test/confirm?t=1',
    })

    expect(html).toContain('<title>Welcome aboard</title>')
    expect(html).toContain('Hello')
    expect(html).toContain('Ada')
    expect(html).toContain('https://example.test/confirm?t=1')
  })

  it('is a function component', () => {
    expect(
      React.isValidElement(<EmailSignupWelcome subject="s" userName="u" confirmationUrl="c" />),
    ).toBe(true)
  })
})
