# useChat — headless chat timeline

`useChat` holds one conversation's messages for a chat screen (chat-1 6.4).
It orders them by `seq`, dedupes them by `seq` and by client message ID, shows
sends at once (optimistic), and fills from history whatever the realtime
stream missed. It renders nothing and touches no DOM, so a web app and a React
Native app use the same hook.

```ts
// Web: from the library root. React Native: from the subpath, which imports React only.
import { useChat } from '@agrippa-io/react-components'
import { useChat } from '@agrippa-io/react-components/chat'
```

## Use

```tsx
// Stable across renders: module scope or useMemo.
const chatApi: ChatApi = {
  listMessages: (id, query) => api.get(`/chat/v1/conversations/${id}/messages`, { params: query }),
  sendMessage: (id, body) => api.post(`/chat/v1/conversations/${id}/messages`, body),
}

const chat = useChat({ conversationId, userId: me.id, api: chatApi, realtime })

chat.items        // stored messages by seq, then pending/failed sends
chat.send('Hi', { mentions: [alice.id] })  // returns the client message id
chat.retry(clientMessageId)                // a failed send, same id: stored once
chat.discard(clientMessageId)
chat.loadOlder()  // the page before the oldest held, while chat.hasOlder
chat.resync()     // reload after a failed first load, or catch up now
chat.lastSeq      // what to mark read (POST …/read { seq })
```

`realtime` is an `@agrippa-io/realtime-client` client (or the portal's
`createMockChatRealtime()`); it is optional. The hook subscribes to
`chat.conversation.{id}` and listens to `chat.*`.

### Options

| Option | Default | |
|---|---|---|
| `conversationId`, `userId` | required | `userId` authors optimistic sends |
| `api` | required | `ChatApi`: `listMessages(id, query)` and `sendMessage(id, body)`, answering the service's `MessagePage` and `Message` |
| `realtime` | none | `ChatRealtimeSource`: `on('chat.*')`, `subscribe(topic)`, and optionally `onTruncated`, `onStateChange` |
| `pageSize` | 50 | history page size (the service allows at most 100) |
| `catchUpOnReconnect` | `true` | ask history `since` the newest whole `seq` each time the connection comes back |
| `generateId` | random UUID | client message IDs (falls back from `crypto.randomUUID` where it is missing) |
| `now` | `new Date()` | the `createdAt` of optimistic sends |

Realtime messages are accepted only on this conversation's topic (never the
user target) and, when the client reports a verified `src` (client >= 1.1),
only from `chat` (realtime-security-1 11.2). `CHAT_PRODUCER` (`'chat'`) and
`REALTIME_PRODUCER` (`'realtime'`, the sender of `signal.*` and
`presence.changed`) are exported for consumers that filter their own listeners.

A change of `conversationId`, `userId`, `api`, `realtime` or `pageSize`
starts a fresh timeline and lets go of the old topic.

### State

| Field | |
|---|---|
| `items` | `ChatTimelineItem[]`: `key` (stable from pending to sent), `messageId?`, `clientMessageId`, `seq?`, `authorId`, `body`, `mentions`, `createdAt`, `editedAt`, `deletedAt`, `status` (`sent`, `pending`, `failed`), `error?`. Fits the chat kit's `MessageList` rows. |
| `status`, `error` | `loading` → `ready`, or `error` when the newest page failed |
| `hasOlder`, `loadingOlder`, `olderError` | paging older |
| `syncing`, `syncError` | a catch-up from history in flight, or why it failed |
| `live`, `liveError` | new messages arrive now: the topic subscription is held **and** the connection is open (or the source reports no state); or why the subscription was refused. `live` goes false during a drop, though the subscription is kept and resumes. |
| `connection` | the realtime connection's state as last reported (`idle`, `connecting`, `open`, `reconnecting`, `paused`, `closed`): the source's `state` at start, then each `onStateChange`. `null` without a source, or when it reports none. |
| `reconnecting` | the connection dropped and is coming back (`reconnecting`, or `connecting` after a drop). A first connect is not a reconnect. |
| `lastSeq` | the newest stored `seq` |

## How it stays correct

- **Order.** Stored messages are kept by `seq`, the per-conversation order the
  service assigns (D2), whatever order they arrive in. Pending sends follow,
  in the order sent.
- **Dedupe.** One message per `seq`. When two copies meet (live and history),
  a delete beats an edit and a later edit beats an earlier one. A stored
  message with the same author and client message ID confirms a pending
  send, whether the HTTP answer or the realtime echo comes first.
- **Optimistic sends.** `send` shows the message as `pending` and posts it.
  A failure leaves it `failed` with the error. `retry` posts it again under
  the same client message ID, so the service stores it once.
- **Resume and gap fill (D5).** The realtime client resumes the topic after
  a reconnect. The hook then asks history for everything `since` the newest
  `seq` with nothing missing below it:
  - when a message arrives past a hole (say 8 after 5),
  - when the resume is reported `truncated`,
  - when the connection comes back (`catchUpOnReconnect`).
  It pages until `more` is false. A hole history cannot fill is accepted as
  gone, so it is not asked for again.
- **Window.** Live messages older than the held window are dropped while
  older history exists. `loadOlder` brings them in order, so no hole opens
  in the middle.
- **Deletes before creates.** A `chat.message.deleted` for a message not yet
  held is kept and applied when the message comes.

## Types

The message shapes are the shared contract's, and the realtime shapes the
realtime client's, imported as types only:

| Type | Is |
|---|---|
| `ChatApiMessage` | `ChatMessage` from `@agrippa-io/platform-contracts/chat` |
| `ChatApiMessageDeleted` | the fields of the contract's `ChatMessageDeleted` the hook reads (`messageId`, `conversationId`, `seq`, `deletedAt`) |
| `ChatRealtimeMessage` | `type`, `payload`, `topic` and `src` of `RealtimeMessage` from `@agrippa-io/realtime-client` |
| `ChatRealtimeState` | the realtime client's `ConnectionState` |
| `ChatRealtimeSource` | the part of `RealtimeClient` the hook calls; a `RealtimeClient` fits as it is |
| `ChatApiMessagePage`, `ChatApiMessageQuery`, `ChatApiSendMessage` | the chat service's HTTP shapes (`/chat/v1`), which the contract does not carry |

Nothing from either package is bundled, so neither is needed at runtime. They
are optional peer dependencies: install `@agrippa-io/platform-contracts`
(`^1.5.0`, with its `zod` peer) and `@agrippa-io/realtime-client` (`^1.0.0`)
to get these types in full. `chat.types.test.ts` checks the hook against both:
the contract's schemas accept its messages, a `RealtimeClient` is a
`ChatRealtimeSource`, and the topic and message type names are the contract's.

## Without React

`createChatController(options)` is the same engine with `getSnapshot()`,
`subscribe(listener)`, `start()`, `stop()` and the actions. The pure steps it
uses are exported as `chatTimeline` (`upsertMessages`, `applyDeleted`,
`applyNewestPage`, `contiguousThrough`, `hasGap`, …) for other stores.

## Testing with the fakes

`@agrippa-io/react-components/chat/testing` exports the doubles this repo's own
tests and the `Hooks / useChat` story use, so an app (the portal, React Native)
can drive `useChat` in its stories and tests without a copy of its own. Like
`/chat`, it imports nothing but the hook's types.

```ts
import { useChat } from '@agrippa-io/react-components/chat'
import {
  CONVERSATION,
  FakeChatRealtime,
  FakeChatServer,
  range,
} from '@agrippa-io/react-components/chat/testing'

const server = new FakeChatServer(range(1, 25), { userId: me.id })
const realtime = new FakeChatRealtime()
const chat = useChat({ conversationId: CONVERSATION, userId: me.id, api: server, realtime })

realtime.created(server.store())          // a message from someone else, live
server.store(); realtime.created(server.store())  // arrives past a gap: catch-up `since`
server.store(); realtime.truncate()       // a truncated resume
realtime.setState('reconnecting')         // connection state
server.sendFailures.push(new Error('x'))  // the next send fails (then retry)
server.holdLists = true; server.release() // hold history answers, then let them go
```

| Export | What |
|---|---|
| `FakeChatServer` | a `ChatApi` with the service's paging (`limit` newest, `before`, `since` up to `sinceLimit`), idempotent sends by client message id stored as `userId` (default `ME`), queued `listFailures`/`sendFailures`, `holdLists`/`release()`, and `store()` for others' messages; records `queries` and `sends` |
| `FakeChatRealtime` | a `ChatRealtimeSource` driven by hand: `emit(type, payload, topic?)`, `emitRaw({ type, payload, topic?, src? })` (as given: no topic, or a `src`), `created(...messages)`, `truncate(topic?)`, `setState(state)`, `refuse` to fail `subscribe`; records `subscribed`/`unsubscribed` |
| `message(seq, over?)`, `range(from, to)` | service-shaped messages in `CONVERSATION` from `ALICE` |
| `CONVERSATION`, `OTHER_CONVERSATION`, `ME`, `ALICE` | fixed ids |
| `deferred()`, `flush()` | promise helpers for tests |

The portal's `createMockChatRealtime()` (react-dev-portal chat mocks, chat-1 6.1)
mocks the realtime *client* (arrive/miss/drop/reconnect scripts) for screens
that take a client; these fakes sit one level lower, at the `useChat` seams.

## Files

| File | |
|---|---|
| `chat.types.ts` | the service shapes (`ChatApi*`, from the contract), `ChatApi`, `ChatRealtimeSource` (from the realtime client), `ChatTimelineItem` |
| `chat.types.test.ts` | the types against the published contract and realtime client |
| `chatTimeline.ts` | the pure timeline steps |
| `chatController.ts` | the engine: subscribe, load, catch up, send |
| `useChat.ts` | the hook (`useSyncExternalStore` over the controller) |
| `testing/fakes.ts` | a fake history server and realtime source for tests and stories, published as `@agrippa-io/react-components/chat/testing` |
| `storybook/useChat.story.tsx` | `Hooks / useChat`: buttons script out-of-order arrival, gaps, truncation and failing sends |
