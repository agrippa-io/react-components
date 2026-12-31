import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { CommandPalette, matchesCommand, type CommandPaletteItem } from './CommandPalette'

const commands: CommandPaletteItem[] = [
  { key: 'home', label: 'Go home', hint: 'g h', icon: <i /> },
  { key: 'users', label: 'Open users', group: 'Admin', keywords: ['people'] },
  { key: 'billing', label: 'Open billing', group: 'Admin', disabled: true },
  { key: 'secret', label: 'Secret', hidden: true },
  { key: 'theme', label: 'Switch theme', group: 'View' },
]

const setup = () => {
  const onSelect = vi.fn()
  const onClose = vi.fn()
  render(<CommandPalette open commands={commands} onSelect={onSelect} onClose={onClose} />)
  return { onSelect, onClose, input: screen.getByLabelText('Search commands') }
}

describe('CommandPalette', () => {
  it('lists visible commands under their group headings', () => {
    setup()
    expect(screen.getByText('Go home')).toBeTruthy()
    expect(screen.getByText('Admin')).toBeTruthy()
    expect(screen.getByText('View')).toBeTruthy()
    expect(screen.queryByText('Secret')).toBeNull()
    expect(screen.getByText('g h')).toBeTruthy()
  })

  it('filters by label, group and keywords', () => {
    const { input } = setup()
    fireEvent.change(input, { target: { value: 'people' } })
    expect(screen.getByText('Open users')).toBeTruthy()
    expect(screen.queryByText('Go home')).toBeNull()
  })

  it('shows the empty text when nothing matches', () => {
    const { input } = setup()
    fireEvent.change(input, { target: { value: 'zzz' } })
    expect(screen.getByText('No matching commands')).toBeTruthy()
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })
  })

  it('runs the active command on Enter and closes', () => {
    const { input, onSelect, onClose } = setup()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith(commands[0])
    expect(onClose).toHaveBeenCalled()
  })

  it('moves with the arrow keys, wrapping, and skips disabled commands', () => {
    const { input, onSelect } = setup()
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    fireEvent.keyDown(input, { key: 'a' })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith(commands[1])
  })

  it('runs a command on click, but not a disabled one', () => {
    const { onSelect } = setup()
    fireEvent.click(screen.getByTestId('command-billing'))
    expect(onSelect).not.toHaveBeenCalled()
    fireEvent.click(screen.getByTestId('command-theme'))
    expect(onSelect).toHaveBeenCalledWith(commands[4])
  })

  it('resets the query when it reopens', () => {
    const onClose = vi.fn()
    const onSelect = vi.fn()
    const { rerender } = render(
      <CommandPalette open commands={commands} onSelect={onSelect} onClose={onClose} />,
    )
    fireEvent.change(screen.getByLabelText('Search commands'), { target: { value: 'home' } })
    rerender(
      <CommandPalette open={false} commands={commands} onSelect={onSelect} onClose={onClose} />,
    )
    rerender(<CommandPalette open commands={commands} onSelect={onSelect} onClose={onClose} />)
    expect((screen.getByLabelText('Search commands') as HTMLInputElement).value).toBe('')
  })

  it('matches every word of the query', () => {
    expect(matchesCommand(commands[1], 'open admin')).toBe(true)
    expect(matchesCommand(commands[1], 'open nope')).toBe(false)
    expect(matchesCommand(commands[0], '')).toBe(true)
  })
})
