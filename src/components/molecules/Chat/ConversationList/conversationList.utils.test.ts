import {
  conversationInitials,
  conversationLabel,
  formatConversationTime,
  formatUnread,
  previewText,
  sortConversations,
  unreadCount,
  type ConversationSummary,
} from './conversationList.utils'

const NOW = '2026-12-06T15:00:00Z'
const opts = { now: NOW, locale: 'en-US', timeZone: 'UTC' }

describe('conversationList.utils', () => {
  it('counts unread from the read position, never below zero', () => {
    expect(unreadCount(14, 12)).toBe(2)
    expect(unreadCount(8, 8)).toBe(0)
    expect(unreadCount(3, 5)).toBe(0)
  })

  it('formats the unread badge', () => {
    expect(formatUnread(0)).toBe('')
    expect(formatUnread(-1)).toBe('')
    expect(formatUnread(7)).toBe('7')
    expect(formatUnread(99)).toBe('99')
    expect(formatUnread(100)).toBe('99+')
    expect(formatUnread(12, 9)).toBe('9+')
  })

  it('makes up to two initials', () => {
    expect(conversationInitials('Grace Hopper')).toBe('GH')
    expect(conversationInitials('announcements')).toBe('A')
    expect(conversationInitials('Ada Byron Lovelace')).toBe('AL')
    expect(conversationInitials('  release-crew ')).toBe('RC')
    expect(conversationInitials('🙏')).toBe('?')
  })

  it('builds the preview line', () => {
    const msg = { preview: 'Ship  it.\n', createdAt: NOW, authorName: 'Ada Lovelace' }
    expect(previewText('group', msg)).toBe('Ada: Ship it.')
    expect(previewText('channel', msg)).toBe('Ada: Ship it.')
    expect(previewText('direct', msg)).toBe('Ship it.')
    expect(previewText('group', { ...msg, authorName: undefined })).toBe('Ship it.')
    expect(previewText('direct', { ...msg, fromMe: true })).toBe('You: Ship it.')
    expect(previewText('group', { ...msg, deleted: true })).toBe('Message deleted')
  })

  it('formats the time by how long ago it was', () => {
    expect(formatConversationTime('2026-12-06T14:58:00Z', opts)).toBe('2:58 PM')
    expect(formatConversationTime('2026-12-05T09:00:00Z', opts)).toBe('Yesterday')
    expect(formatConversationTime('2026-12-02T09:00:00Z', opts)).toBe('Wed')
    expect(formatConversationTime('2026-10-20T09:00:00Z', opts)).toBe('Oct 20')
    expect(formatConversationTime('2025-10-20T09:00:00Z', opts)).toBe('Oct 20, 2025')
    expect(formatConversationTime('2026-12-08T09:00:00Z', opts)).toBe('Dec 8')
    expect(formatConversationTime('not a date', opts)).toBe('')
  })

  it('formats against the current time by default', () => {
    expect(formatConversationTime(new Date().toISOString())).toMatch(/\d:\d\d/)
  })

  it('sorts newest activity first, empty conversations last in the order given', () => {
    const row = (id: string, at?: string): ConversationSummary => ({
      id,
      kind: 'group',
      title: id,
      unread: 0,
      lastMessage: at ? { preview: '', createdAt: at } : null,
    })
    const sorted = sortConversations([
      row('empty-1'),
      row('old', '2026-12-01T00:00:00Z'),
      row('new', '2026-12-06T00:00:00Z'),
      row('empty-2'),
      row('bad', 'nope'),
    ])
    expect(sorted.map((c) => c.id)).toEqual(['new', 'old', 'empty-1', 'empty-2', 'bad'])
  })

  it('names a row for assistive tech', () => {
    expect(
      conversationLabel({
        id: '1',
        kind: 'direct',
        title: 'Grace Hopper',
        unread: 2,
        presence: 'online',
      }),
    ).toBe('Grace Hopper, online, 2 unread')
    expect(
      conversationLabel({ id: '2', kind: 'group', title: 'Release crew', unread: 5, mentions: 1 }),
    ).toBe('Release crew, group, 5 unread, 1 mention')
    expect(
      conversationLabel({
        id: '3',
        kind: 'channel',
        title: 'announcements',
        unread: 120,
        mentions: 2,
        muted: true,
        archived: true,
      }),
    ).toBe('announcements, channel, 99+ unread, 2 mentions, muted, archived')
    expect(conversationLabel({ id: '4', kind: 'direct', title: 'Ada', unread: 0 })).toBe('Ada')
  })
})
