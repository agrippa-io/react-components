# Chat components

The chat UI kit (chat-1 6, D10): the pieces the portal's `/chat` reference app
and other platform apps build a chat screen from. They take plain props shaped
like `node-service-chat`'s answers, so a screen maps the API data straight in.
Chat stores user ids only, so the screen resolves names from the directory
before it passes them in.

| Component | Shows | Fed from |
|---|---|---|
| `ConversationList` | The viewer's conversations, one row each: an avatar (initials, `#` for a channel) with the peer's presence dot for a direct conversation, the title, the last message (`You:` for your own, the author's first name in groups and channels, `Message deleted` when deleted, `No messages yet` when empty), its time, and the unread count with an `@` badge when there are unread mentions. Muted rows have a grey badge; archived rows are dimmed. Has selected, loading, failed (with retry), empty and `Load more` states. | `GET /chat/v1/conversations` → `conversations[]` (`unread`, `membership.muted`, `archivedAt`, `nextCursor`), updated by the `chat.conversation.updated` row (`unreadCount`, `lastMessage`), with presence from `presence.changed` |

```tsx
import { ConversationList, sortConversations } from '@agrippa-io/react-components'

<ConversationList
  conversations={sortConversations(rows)}
  selectedId={openId}
  onSelect={(id) => navigate(`/chat/${id}`)}
  hasMore={Boolean(page.nextCursor)}
  onLoadMore={fetchNextPage}
/>
```

A row is a `ConversationSummary`:

```ts
{
  id, kind: 'direct' | 'group' | 'channel',
  title,                 // the peer's name for a direct conversation
  unread,                // lastSeq - lastReadSeq
  mentions?,             // unread messages that mention the viewer
  muted?, archived?,
  lastMessage?: { preview, createdAt, authorName?, fromMe?, deleted? } | null,
  presence?: 'online' | 'offline',  // direct only
  onlineCount?,          // groups and channels
  avatarUrl?,
}
```

Rows render in the order given. `sortConversations` puts the newest activity
first and conversations with no messages last.

## Helpers

`conversationList.utils.ts` exports `unreadCount` (`lastSeq - lastReadSeq`,
never below zero), `formatUnread` (`99+` above `MAX_UNREAD`),
`conversationInitials`, `previewText`, `formatConversationTime` (the time today,
`Yesterday`, the weekday within a week, then the date; pass `now` and `timeZone`
for stable output), `sortConversations` and `conversationLabel` (each row's
accessible name, e.g. `Release crew, group, 5 unread, 1 mention`).

## Stories

The stories are under `Components / molecules / Chat`:

- **ConversationList:** every row state, a selected row, click to select (with
  a `play` test), `99+` counts, more pages, loading more, loading, failed and
  empty. Their rows mirror the portal's chat mocks (react-dev-portal
  `src/api/mocks/platform/chat.ts`).
