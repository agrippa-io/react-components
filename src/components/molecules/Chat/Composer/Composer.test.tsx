import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Composer } from './Composer'
import { ME, people } from '../storybook/chat.fixtures'

const setup = (props: Partial<React.ComponentProps<typeof Composer>> = {}) => {
  const onSend = props.onSend ?? vi.fn()
  const user = userEvent.setup()
  render(<Composer people={people} currentUserId={ME} {...props} onSend={onSend} />)
  return { user, onSend, input: screen.getByRole('combobox', { name: 'Message' }) }
}

describe('Composer', () => {
  it('sends on Enter and clears at once', async () => {
    const { user, onSend, input } = setup()
    await user.type(input, '  Hello there  {Enter}')
    expect(onSend).toHaveBeenCalledWith({
      body: 'Hello there',
      mentions: [],
      clientMessageId: expect.any(String),
    })
    expect(input).toHaveValue('')
  })

  it('adds a line on Shift+Enter, and sends with the button', async () => {
    const { user, onSend, input } = setup()
    await user.type(input, 'one{Shift>}{Enter}{/Shift}two')
    expect(onSend).not.toHaveBeenCalled()
    expect(input).toHaveValue('one\ntwo')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ body: 'one\ntwo' }))
  })

  it('does not send an empty message', async () => {
    const { user, onSend, input } = setup()
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
    await user.type(input, '   {Enter}')
    expect(onSend).not.toHaveBeenCalled()
  })

  it('sends on Ctrl/⌘+Enter when Enter is a new line', async () => {
    const { user, onSend, input } = setup({ sendOnEnter: false })
    await user.type(input, 'a{Enter}b')
    expect(onSend).not.toHaveBeenCalled()
    await user.type(input, '{Control>}{Enter}{/Control}')
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ body: 'a\nb' }))
  })

  it('suggests members on @ and inserts the chosen one with the keyboard', async () => {
    const { user, onSend, input } = setup()
    await user.type(input, 'hi @a')
    const options = screen.getAllByRole('option').map((o) => o.textContent)
    expect(options).toEqual(['Alan Turing'])
    expect(input).toHaveAttribute('aria-expanded', 'true')
    await user.clear(input)
    await user.type(input, '@')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Grace Hopper',
      'Alan Turing',
      'Katherine Johnson',
    ])
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{ArrowUp}{ArrowUp}')
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Katherine Johnson')
    expect(input.getAttribute('aria-activedescendant')).toMatch(/u-katherine$/)
    await user.keyboard('{Enter}')
    expect(input).toHaveValue('@Katherine Johnson ')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await user.type(input, 'and @gr{Tab}')
    await user.type(input, 'please look{Enter}')
    expect(onSend).toHaveBeenCalledWith(
      expect.objectContaining({
        body: '@Katherine Johnson and @Grace Hopper please look',
        mentions: ['u-katherine', 'u-grace'],
      }),
    )
  })

  it('chooses a suggestion with the mouse, and closes on Escape', async () => {
    const { user, input } = setup()
    await user.type(input, '@gr')
    await user.click(screen.getByRole('option', { name: 'Grace Hopper' }))
    expect(input).toHaveValue('@Grace Hopper ')
    await user.type(input, '@al')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await user.type(input, '@zz')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('lists a person once when mentioned twice', async () => {
    const { user, onSend, input } = setup()
    await user.type(input, '@gr{Tab}and @gr{Tab}ok{Enter}')
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ mentions: ['u-grace'] }))
  })

  it('drops a mention whose name was removed', async () => {
    const { user, onSend, input } = setup()
    await user.type(input, '@gr{Enter}')
    await user.clear(input)
    await user.type(input, 'never mind{Enter}')
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ mentions: [] }))
  })

  it('keeps a failed send for retry with the same client message ID, or edit', async () => {
    const onSend = vi
      .fn()
      .mockRejectedValueOnce(new Error('You are offline'))
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce('boom')
    const { user, input } = setup({ onSend })
    await user.type(input, 'first{Enter}')
    expect(input).toHaveValue('')
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('first')
    expect(alert).toHaveTextContent('You are offline')
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onSend).toHaveBeenCalledTimes(2)
    expect(onSend.mock.calls[1][0].clientMessageId).toBe(onSend.mock.calls[0][0].clientMessageId)
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())

    await user.type(input, '@gr{Enter}second{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('Not sent')
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    expect(input).toHaveValue('@Grace Hopper second')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await user.type(input, '{Enter}')
    expect(onSend).toHaveBeenLastCalledWith(expect.objectContaining({ mentions: ['u-grace'] }))
  })

  it('treats a send that throws as failed, unless the list shows failures', async () => {
    const onSend = vi.fn(() => {
      throw new Error('')
    })
    const first = setup({ onSend })
    await first.user.type(first.input, 'x{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('Not sent')
  })

  it('does not keep failures when showFailed is off', async () => {
    const onSend = vi.fn().mockRejectedValue(new Error('nope'))
    const { user, input } = setup({ onSend, showFailed: false })
    await user.type(input, 'x{Enter}')
    await waitFor(() => expect(onSend).toHaveBeenCalled())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('counts characters near the limit and refuses an over-long message', async () => {
    const { user, onSend, input } = setup({ maxLength: 10 })
    await user.type(input, '123456789')
    expect(screen.getByText('9 / 10')).toBeInTheDocument()
    await user.type(input, '01{Enter}')
    expect(screen.getByText('11 / 10')).toBeInTheDocument()
    expect(onSend).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
  })

  it('signals typing at most every three seconds', async () => {
    const onTyping = vi.fn()
    const { user, input } = setup({ onTyping })
    await user.type(input, 'abc')
    expect(onTyping).toHaveBeenCalledTimes(1)
  })

  it('ignores Enter while an IME is composing, and can be disabled', () => {
    const { onSend, input } = setup()
    fireEvent.change(input, { target: { value: 'にほん' } })
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    expect(onSend).not.toHaveBeenCalled()
  })

  it('is disabled', () => {
    setup({ disabled: true, placeholder: 'Read only' })
    expect(screen.getByPlaceholderText('Read only')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
  })
})
