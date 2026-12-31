import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AuthTemplate } from './AuthTemplate'

describe('AuthTemplate', () => {
  it('renders every slot', () => {
    render(
      <AuthTemplate
        logo={<i>logo</i>}
        title="Sign in"
        subtitle="Welcome"
        footer={<u>foot</u>}
        toasts={<b>toast</b>}
        sx={[{ m: 0 }]}
      >
        <p>form</p>
      </AuthTemplate>,
    )
    for (const t of ['logo', 'Sign in', 'Welcome', 'foot', 'toast', 'form'])
      expect(screen.getByText(t)).toBeTruthy()
    expect(document.querySelector('[data-ui="auth-template"]')).toBeTruthy()
  })

  it('renders with children only', () => {
    render(
      <AuthTemplate ui="x" sx={{ m: 0 }}>
        hi
      </AuthTemplate>,
    )
    expect(document.querySelector('[data-ui="x"]')).toBeTruthy()
    expect(screen.queryByRole('heading')).toBeNull()
  })
})
