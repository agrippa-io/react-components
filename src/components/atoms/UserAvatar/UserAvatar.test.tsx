import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { initialsOf, UserAvatar } from './UserAvatar'

describe('UserAvatar', () => {
  it('shows the first two initials', () => {
    render(<UserAvatar user={{ displayName: 'ada byron lovelace' }} />)
    expect(screen.getByText('AB')).toBeTruthy()
  })

  it('shows ? without a user or a name', () => {
    const { rerender } = render(<UserAvatar />)
    expect(screen.getByText('?')).toBeTruthy()
    rerender(<UserAvatar user={null} />)
    expect(screen.getByText('?')).toBeTruthy()
    expect(initialsOf('   ')).toBe('?')
  })

  it('shows the picture when there is one', () => {
    const { container } = render(
      <UserAvatar user={{ displayName: 'Ada', avatarUrl: 'a.png' }} sx={{ width: 40 }} />,
    )
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('Ada')
  })
})
