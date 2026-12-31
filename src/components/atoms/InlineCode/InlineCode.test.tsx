import React from 'react'
import { render, screen } from '@testing-library/react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { describe, expect, it } from 'vitest'

import { InlineCode } from './InlineCode'

describe('InlineCode', () => {
  it('renders a code element', () => {
    render(<InlineCode>npm test</InlineCode>)
    expect(screen.getByText('npm test').tagName).toBe('CODE')
  })

  it('uses the theme mono font token and accepts sx', () => {
    const theme = createTheme()
    Object.assign(theme, { tokens: { font: { mono: 'Fira Mono' } } })
    render(
      <ThemeProvider theme={theme}>
        <InlineCode sx={{ color: 'red' }}>a</InlineCode>
        <InlineCode sx={[{ color: 'blue' }]}>b</InlineCode>
      </ThemeProvider>,
    )
    expect(getComputedStyle(screen.getByText('a')).fontFamily).toContain('Fira Mono')
  })
})
