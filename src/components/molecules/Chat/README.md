# Chat components

The chat UI kit (chat-1 6, D10: 6.2 and 6.3): the pieces the portal's `/chat` reference app
and other platform apps build a chat screen from. They take plain props shaped
like `node-service-chat`'s answers, so a screen maps the API data straight in.
Chat stores user ids only, so the screen resolves names from the directory
before it passes them in.

| Component | Shows | Fed from |
|---|---|---|
| `ConversationList` | The viewer's conversations, one row each: an avatar (initials, `#` for a channel) with the peer's presence dot for a direct conversation, the title, the last message (`You:` for your own, the author's first name in groups and channels, `Message deleted` when deleted, `No messages yet` when empty), its time, and the unread count with an `@` badge when there are unread mentions. Muted rows have a grey badge; archived rows are dimmed. Has selected, loading, failed (with retry), empty and `Load more` states. | `GET /chat/v1/conversations` → `conversations[]` (`unread`, `membership.muted`, `archivedAt`, `nextCursor`), updated by the `chat.conversation.updated` row (`unreadCount`, `lastMessage`), with presence from `presence.changed` |
| `MessageList` | A conversation's messages with virtual scrolling over measured rows. Asks for older pages when the viewer scrolls near the top (or the first page does not fill it) and holds the viewport in place when they arrive. Day separators (`Today`, `Yesterday`, then dates), a `New messages` line at the viewer's read position, edited and deleted marks, `@` mentions highlighted (the viewer's own more strongly), `Seen by` read markers, and pending and failed sends with Retry and Discard, and a per-message menu with Edit, Delete and Report (see [Per-message actions](#per-message-actions)). Follows new messages while at the bottom, always after the viewer's own send, and offers `Jump to latest` otherwise. | `GET /chat/v1/conversations/:id/messages?before=` → `messages[]` (`more` → `hasOlder`); read positions (`ReadPosition`: `userId`, `lastReadSeq`); `PATCH`/`DELETE …/messages/:seq`, `POST …/messages/:seq/reports` |
| `Composer` | The message input. `@` opens member suggestions (arrow keys, Enter or Tab to choose, Escape to close); Enter sends and Shift+Enter adds a line (or Ctrl/⌘+Enter sends with `sendOnEnter={false}`). The send is optimistic: the input clears at once and the draft carries a `clientMessageId`; if `onSend` rejects, the message stays below the input with Retry (the same `clientMessageId`, so the resend is idempotent) and Edit. A counter shows from 90% of the 4000-character limit. `onTyping` fires at most every 3 seconds. | `POST /chat/v1/conversations/:id/messages` body: `{ body, mentions, clientMessageId }` |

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

### Messages and the composer

```tsx
import { Composer, MessageList } from '@agrippa-io/react-components'

<MessageList
  messages={chat.messages}          // sent ones by seq; pending/failed sends (no seq) last
  people={members}                  // { id, name, avatarUrl? }
  currentUserId={me.id}
  lastReadSeq={membership.lastReadSeq}
  readPositions={chat.readPositions}       // ReadPosition: { userId, lastReadSeq }
  hasOlder={chat.hasOlder}
  loadingOlder={chat.loadingOlder}
  onLoadOlder={chat.loadOlder}
  onRetry={(m) => chat.retry(m.clientMessageId)}
  onDiscard={(m) => chat.discard(m.clientMessageId)}
  onEdit={(m, edit) => api.patch(`/chat/v1/conversations/${id}/messages/${m.seq}`, edit)}
  onDelete={(m) => api.delete(`/chat/v1/conversations/${id}/messages/${m.seq}`)}
  onReport={(m, reason) => api.post(`/chat/v1/conversations/${id}/messages/${m.seq}/reports`, { reason })}
  canModerate={membership.role === 'admin'}
  height="calc(100vh - 200px)"
/>

<Composer people={members} currentUserId={me.id} onSend={chat.send} onTyping={chat.typing}
  showFailed={false} />
```

### Per-message actions

Each stored message (it has a `seq`, is `sent` and not deleted) gets a `⋯`
menu, shown on hover or keyboard focus (always on touch screens), with the
actions the viewer may take. An action appears only when its handler is
passed (followups-3 chat-1-38):

| Action | Offered on | Handler | Service route |
|---|---|---|---|
| Edit | the viewer's own messages | `onEdit(message, { body, mentions })` | `PATCH /chat/v1/conversations/:id/messages/:seq` |
| Delete | the viewer's own messages; everyone's with `canModerate` (conversation admin, `can_moderate`) | `onDelete(message)` | `DELETE /chat/v1/conversations/:id/messages/:seq` |
| Report | other members' messages, once each | `onReport(message, reason)` | `POST /chat/v1/conversations/:id/messages/:seq/reports` `{ reason }` |

- **Edit** opens an editor in place of the body: Enter saves, Shift+Enter adds
  a line, Escape or Cancel closes it. An unchanged body closes without a call;
  a blank or over-`maxLength` (4000) one is refused in place. `mentions` are
  the members whose `@Name` is in the new body (`mentionedIds`). The list
  does not change the message itself: the edited message arrives through
  `messages` (the `PATCH` response or `chat.message.updated`).
- **Delete** asks first, in a dialog that says when an admin is deleting
  someone else's message.
- **Report** asks for a reason (1–1000 characters, trimmed). Once it is sent
  the message says so and Report is no longer offered on it (a repeat would
  return the first report anyway).

A handler may return a promise: while it runs the editor or dialog is
disabled, and if it rejects it stays open showing the error's `message` (or a
generic one), so the viewer can try again. Drafts and open dialogs live in the
list, not in the rows, so they survive virtual scrolling. An edit closes if
its message is deleted meanwhile. The pieces (`MessageActionsMenu`,
`MessageEditor`, `DeleteMessageDialog`, `ReportMessageDialog`) and the rules
(`messageActions`, `buildEdit`, `checkReason`) are exported for other layouts.

When the list shows failed sends (as above, with `useChat`), pass
`showFailed={false}` to the composer so a failure shows once. On its own the
composer keeps failures itself.

## Message shape

`ChatMessageView` is the service's `Message` with `messageId` and `seq`
optional (a pending send has neither), plus `status` (`sent` by default,
`pending`, `failed`) and an optional `error`. Rows are keyed by
`clientMessageId`, so a pending message keeps its row, height and position
when the service confirms it.

## Importing

```ts
import { Composer, ConversationList, MessageList } from '@agrippa-io/react-components/chat/ui'
import { useChat } from '@agrippa-io/react-components/chat'
```

The kit is exported from the package root too, but a browser app should use the
`/chat/ui` subpath: it is a separate build entry on React and MUI alone, while
the root also carries the email renderer (mjml, which is Node-only).
`index.test.ts` checks that both export the same components and helpers.

## Avatars

`MessageList` and `ConversationList` draw initials-only avatars on `primary.main` with `primary.contrastText`, not MUI's default greys, which fail WCAG AA contrast (4.5:1) for the initials in both light and dark mode. Pick a theme whose primary pair passes; the tests check the default theme in both modes. To change the colours, target `.MuiAvatar-root` from the component's `sx`.

## Read markers

The `New messages` line goes above the first message after `lastReadSeq` that
someone else wrote. Each other member in `readPositions` is shown as `Seen by`
under the last message at or before their `lastReadSeq`, except on a message
they wrote; the viewer and members at 0 are left out.

## Virtual scrolling

Only the rows in the viewport plus `overscan` pixels (600 by default) are in
the DOM. Rows start at `estimatedRowHeight` (56) and are measured once
rendered, and again by a `ResizeObserver` when they change size. Before a
layout change the list notes the first row in view and its offset, and puts it
back afterwards, so a page prepended above, or a row re-measured above, does
not move what the viewer is reading. `computeVirtualRange` and `rowOffsets`
are exported for other lists.

## Helpers

`conversationList.utils.ts` exports `unreadCount` (`lastSeq - lastReadSeq`,
never below zero), `formatUnread` (`99+` above `MAX_UNREAD`),
`conversationInitials`, `previewText`, `formatConversationTime` (the time today,
`Yesterday`, the weekday within a week, then the date; pass `now` and `timeZone`
for stable output), `sortConversations` and `conversationLabel` (each row's
accessible name, e.g. `Release crew, group, 5 unread, 1 mention`).

`chat.utils.ts`: `buildMessageRows` (the rows: days, unread line, headers,
read markers), `orderMessages`, `toDayKey`, `formatDayLabel`,
`formatMessageTime`, `splitMentions` and `personInitials`. `Composer/composer.utils.ts`:
`findMentionQuery`, `matchPeople`, `insertMention`, `mentionedIds` and
`newClientMessageId`. Dates take an optional `timeZone` and `locale`.

## Stories

The stories are under `Components / molecules / Chat`:

- **ConversationList:** every row state, a selected row, click to select (with
  a `play` test), `99+` counts, more pages, loading more, loading, failed and
  empty. Their rows mirror the portal's chat mocks (react-dev-portal
  `src/api/mocks/platform/chat.ts`).
- **MessageList:** a conversation with every message state, unread, read
  markers, 10,000 messages, load older on scroll (pages of 40 with a delay),
  loading, empty, and with the composer (an optimistic send where every third
  send fails and Retry resends), and with actions (Edit, Delete and Report,
  where every third action fails to show the error).
- **Composer:** default, Ctrl/⌘+Enter to send, every send failing, near the
  limit, and disabled.
