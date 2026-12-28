import React from 'react'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'

import { MessageList, type MessageListProps } from './MessageList'
import { MessageEditor } from './MessageActions'
import { ME, conversation, people } from '../storybook/chat.fixtures'

const base: MessageListProps = {
  messages: conversation,
  people,
  currentUserId: ME,
  now: new Date('2026-12-06T16:00:00Z'),
  timeZone: 'UTC',
  locale: 'en-US',
  height: 480,
}

const MINE = 'Actions for the message from You at 9:05 AM'
const GRACES = 'Actions for the message from Grace Hopper at 9:02 AM'

const openMenu = (label: string) => fireEvent.click(screen.getByRole('button', { name: label }))
const choose = (name: string) => fireEvent.click(screen.getByRole('menuitem', { name }))
const editBox = () => screen.getByRole('textbox', { name: 'Edit message' })

describe('MessageList actions', () => {
  it('shows no actions without handlers', () => {
    render(<MessageList {...base} />)
    expect(screen.queryByRole('button', { name: /^Actions for/ })).not.toBeInTheDocument()
  })

  it('offers Edit and Delete on the viewer’s messages and Report on others’', () => {
    render(<MessageList {...base} onEdit={vi.fn()} onDelete={vi.fn()} onReport={vi.fn()} />)
    // Messages 1, 2, 4 and 5 are stored and not deleted; pending and failed sends get none.
    expect(screen.getAllByRole('button', { name: /^Actions for/ })).toHaveLength(4)

    openMenu(MINE)
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'Edit',
      'Delete',
    ])
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' })

    openMenu(GRACES)
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Report'])
  })

  it('offers Delete on everyone’s messages to a conversation admin', () => {
    render(<MessageList {...base} onDelete={vi.fn()} canModerate />)
    openMenu(GRACES)
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Delete'])
    choose('Delete')
    expect(screen.getByRole('dialog')).toHaveTextContent('as a conversation admin')
  })

  it('edits a message in place and saves the body and mentions', async () => {
    const onEdit = vi.fn().mockResolvedValue(undefined)
    render(<MessageList {...base} onEdit={onEdit} />)
    openMenu(MINE)
    choose('Edit')
    expect(editBox()).toHaveValue('Yes, after the migration finishes.')

    fireEvent.change(editBox(), { target: { value: 'Yes, @Grace Hopper, after the migration.' } })
    fireEvent.keyDown(editBox(), { key: 'Enter' })
    await waitFor(() =>
      expect(screen.queryByRole('textbox', { name: 'Edit message' })).not.toBeInTheDocument(),
    )
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ seq: 2 }), {
      body: 'Yes, @Grace Hopper, after the migration.',
      mentions: ['u-grace'],
    })
  })

  it('saves with the button, and closes without saving when nothing changed', async () => {
    const onEdit = vi.fn()
    render(<MessageList {...base} onEdit={onEdit} />)
    openMenu(MINE)
    choose('Edit')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.queryByRole('textbox', { name: 'Edit message' })).not.toBeInTheDocument()
    expect(onEdit).not.toHaveBeenCalled()

    openMenu(MINE)
    choose('Edit')
    fireEvent.change(editBox(), { target: { value: 'Changed.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(onEdit).toHaveBeenCalledTimes(1))
  })

  it('cancels an edit with Escape or Cancel, and Shift+Enter does not save', () => {
    const onEdit = vi.fn()
    render(<MessageList {...base} onEdit={onEdit} />)
    openMenu(MINE)
    choose('Edit')
    fireEvent.change(editBox(), { target: { value: 'Draft' } })
    fireEvent.keyDown(editBox(), { key: 'Enter', shiftKey: true })
    fireEvent.keyDown(editBox(), { key: 'a' })
    expect(editBox()).toBeInTheDocument()
    fireEvent.keyDown(editBox(), { key: 'Escape' })
    expect(screen.queryByRole('textbox', { name: 'Edit message' })).not.toBeInTheDocument()

    openMenu(MINE)
    choose('Edit')
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('textbox', { name: 'Edit message' })).not.toBeInTheDocument()
    expect(onEdit).not.toHaveBeenCalled()
  })

  it('refuses a blank edit, and keeps the editor open with the error when saving fails', async () => {
    const onEdit = vi.fn().mockRejectedValueOnce(new Error('You can no longer edit this message.'))
    render(<MessageList {...base} onEdit={onEdit} />)
    openMenu(MINE)
    choose('Edit')
    fireEvent.change(editBox(), { target: { value: '   ' } })
    fireEvent.keyDown(editBox(), { key: 'Enter' })
    expect(screen.getByText('A message cannot be empty.')).toBeInTheDocument()
    expect(onEdit).not.toHaveBeenCalled()

    fireEvent.change(editBox(), { target: { value: 'Fixed' } })
    expect(screen.queryByText('A message cannot be empty.')).not.toBeInTheDocument()
    fireEvent.keyDown(editBox(), { key: 'Enter' })
    expect(await screen.findByText('You can no longer edit this message.')).toBeInTheDocument()
    expect(editBox()).toHaveValue('Fixed')
    expect(editBox()).not.toBeDisabled()
  })

  it('ends an edit when the message is deleted underneath it', () => {
    const { rerender } = render(<MessageList {...base} onEdit={vi.fn()} />)
    openMenu(MINE)
    choose('Edit')
    expect(editBox()).toBeInTheDocument()
    const messages = conversation.map((m) =>
      m.seq === 2 ? { ...m, body: '', deletedAt: '2026-12-06T11:00:00Z' } : m,
    )
    rerender(<MessageList {...base} messages={messages} onEdit={vi.fn()} />)
    expect(screen.queryByRole('textbox', { name: 'Edit message' })).not.toBeInTheDocument()
  })

  it('deletes after a confirmation', async () => {
    const onDelete = vi.fn().mockResolvedValue(undefined)
    render(<MessageList {...base} onDelete={onDelete} />)
    openMenu(MINE)
    choose('Delete')
    const dialog = screen.getByRole('dialog', { name: 'Delete this message?' })
    expect(dialog).toHaveTextContent('This cannot be undone.')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ seq: 2 }))
  })

  it('keeps the delete dialog open with the error when the delete fails, and cancels', async () => {
    const onDelete = vi.fn().mockRejectedValue('offline')
    render(<MessageList {...base} onDelete={onDelete} />)
    openMenu(MINE)
    choose('Delete')
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The message was not deleted. Try again.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('reports a message with a reason, once', async () => {
    const onReport = vi.fn().mockResolvedValue(undefined)
    render(<MessageList {...base} onReport={onReport} />)
    openMenu(GRACES)
    choose('Report')
    const dialog = screen.getByRole('dialog', { name: 'Report this message' })
    const reason = within(dialog).getByRole('textbox', { name: 'Reason' })

    fireEvent.click(within(dialog).getByRole('button', { name: 'Report' }))
    expect(within(dialog).getByText('Say what is wrong with this message.')).toBeInTheDocument()
    expect(onReport).not.toHaveBeenCalled()

    fireEvent.change(reason, { target: { value: '  Spam link  ' } })
    expect(within(dialog).getByText('9 / 1000')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Report' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(onReport).toHaveBeenCalledWith(expect.objectContaining({ seq: 1 }), 'Spam link')

    const message = screen.getByLabelText('Grace Hopper at 9:02 AM')
    expect(message).toHaveTextContent('Reported. Your organization’s admins will review it.')
    expect(screen.queryByRole('button', { name: GRACES })).not.toBeInTheDocument()
  })

  it('shows why a report failed and lets the viewer try again', async () => {
    const onReport = vi
      .fn()
      .mockRejectedValueOnce(new Error('This message was deleted.'))
      .mockResolvedValueOnce(undefined)
    render(<MessageList {...base} onReport={onReport} />)
    openMenu(GRACES)
    choose('Report')
    fireEvent.change(screen.getByRole('textbox', { name: 'Reason' }), {
      target: { value: 'Abuse' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Report' }))
    expect(await screen.findByText('This message was deleted.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Report' }))
    await waitFor(() => expect(onReport).toHaveBeenCalledTimes(2))
  })
})

describe('MessageList actions racing the list', () => {
  const deleted = conversation.map((m) =>
    m.seq === 2 ? { ...m, body: '', deletedAt: '2026-12-06T11:00:00Z' } : m,
  )

  it.each([
    ['saved', (d: { resolve: () => void; reject: (e: unknown) => void }) => d.resolve()],
    [
      'not saved',
      (d: { resolve: () => void; reject: (e: unknown) => void }) => d.reject(new Error('late')),
    ],
  ])('ignores an edit that is %s after its message was deleted', async (_name, settle) => {
    let handle!: { resolve: () => void; reject: (e: unknown) => void }
    const onEdit = vi.fn(
      () =>
        new Promise<void>((resolve, reject) => {
          handle = { resolve, reject }
        }),
    )
    const { rerender } = render(<MessageList {...base} onEdit={onEdit} />)
    openMenu(MINE)
    choose('Edit')
    fireEvent.change(editBox(), { target: { value: 'Changed' } })
    fireEvent.keyDown(editBox(), { key: 'Enter' })
    await waitFor(() => expect(onEdit).toHaveBeenCalled())

    rerender(<MessageList {...base} messages={deleted} onEdit={onEdit} />)
    expect(screen.queryByRole('textbox', { name: 'Edit message' })).not.toBeInTheDocument()
    settle(handle)

    await waitFor(() =>
      expect(screen.queryByRole('textbox', { name: 'Edit message' })).not.toBeInTheDocument(),
    )
  })

  it('does nothing when saving after the edit handler is gone', () => {
    const onEdit = vi.fn()
    const { rerender } = render(<MessageList {...base} onEdit={onEdit} />)
    openMenu(MINE)
    choose('Edit')
    fireEvent.change(editBox(), { target: { value: 'Changed' } })
    rerender(<MessageList {...base} onEdit={undefined} />)

    fireEvent.keyDown(editBox(), { key: 'Enter' })

    expect(onEdit).not.toHaveBeenCalled()
  })

  it('cancels the report dialog', async () => {
    render(<MessageList {...base} onReport={vi.fn()} />)
    openMenu(GRACES)
    choose('Report')

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('MessageEditor', () => {
  it('shows a counter near the limit', () => {
    render(
      <MessageEditor
        value={'x'.repeat(95)}
        onChange={vi.fn()}
        onSave={vi.fn()}
        onCancel={vi.fn()}
        maxLength={100}
      />,
    )
    expect(screen.getByText('95 / 100')).toBeInTheDocument()
  })
})
