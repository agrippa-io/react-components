import type { ConversationSummary } from '../conversationList.utils'

/** The time the stories measure from, so their times stay stable. */
export const STORY_NOW = '2026-12-06T15:00:00Z'
export const STORY_TIME = { now: STORY_NOW, locale: 'en-US', timeZone: 'UTC' }

/**
 * The portal mocks' conversations (react-dev-portal `src/api/mocks/platform/chat.ts`,
 * chat-1 6.1) as list rows: a direct one with 2 unread, a group with a
 * mention, a muted channel, an archived group and an empty one.
 */
export const CONVERSATIONS: ConversationSummary[] = [
  {
    id: 'direct',
    kind: 'direct',
    title: 'Grace Hopper',
    unread: 2,
    presence: 'online',
    lastMessage: {
      preview: 'Fixed in the next build, re-running the pipeline.',
      createdAt: '2026-12-06T14:58:00Z',
      authorName: 'Grace Hopper',
    },
  },
  {
    id: 'release',
    kind: 'group',
    title: 'Release crew',
    unread: 5,
    mentions: 1,
    onlineCount: 3,
    lastMessage: {
      preview: '@Linus the invoice run finished, totals match the ledger.',
      createdAt: '2026-12-06T14:21:00Z',
      authorName: 'Ada Lovelace',
    },
  },
  {
    id: 'announcements',
    kind: 'channel',
    title: 'announcements',
    unread: 12,
    muted: true,
    onlineCount: 2,
    lastMessage: {
      preview:
        'A longer one, so the list has to wrap: we agreed to keep the old endpoint for two more weeks while the mobile apps pick up the new client.',
      createdAt: '2026-12-05T18:40:00Z',
      authorName: 'Margaret Hamilton',
    },
  },
  {
    id: 'linus',
    kind: 'direct',
    title: 'Linus Torvalds',
    unread: 0,
    presence: 'offline',
    lastMessage: { preview: 'Ship it.', createdAt: '2026-12-02T10:05:00Z', fromMe: true },
  },
  {
    id: 'archived',
    kind: 'group',
    title: 'Q3 launch',
    unread: 0,
    archived: true,
    lastMessage: {
      preview: '',
      createdAt: '2026-10-14T09:00:00Z',
      authorName: 'Ada Lovelace',
      deleted: true,
    },
  },
  { id: 'empty', kind: 'group', title: 'Design review', unread: 0, lastMessage: null },
]
