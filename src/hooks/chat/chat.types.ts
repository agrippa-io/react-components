// The shapes `useChat` reads and writes. The `ChatApi*` types mirror the chat
// service's HTTP contract (`node-service-chat`, `/chat/v1`), so an app passes
// its generated client's answers straight through. Nothing here imports the
// DOM, MUI or a transport: web and React Native share it.

/** A stored message (`Message`): the service assigns `messageId` and the per-conversation `seq`. */
export interface ChatApiMessage {
  messageId: string
  conversationId: string
  organizationId: string
  seq: number
  clientMessageId: string
  authorId: string
  body: string
  mentions: string[]
  createdAt: string
  editedAt: string | null
  deletedAt: string | null
}

/** `MessagePage`: messages by `seq`, oldest first, and whether more exist in the direction read. */
export interface ChatApiMessagePage {
  messages: ChatApiMessage[]
  more: boolean
}

/**
 * The query of `GET /conversations/:id/messages`. Bounds are exclusive.
 * No bound: the newest `limit`. `before`: the newest below it (page older).
 * `since` alone: every message above it, up to 500 a call (catch-up).
 */
export interface ChatApiMessageQuery {
  before?: number
  after?: number | null
  limit?: number
  since?: number | null
}

/** `SendMessage`: the client message id makes the send idempotent (chat-1 D2). */
export interface ChatApiSendMessage {
  clientMessageId: string
  body: string
  mentions: string[]
}

/** The two HTTP calls the hook makes. Wrap the app's API client in this. */
export interface ChatApi {
  listMessages(conversationId: string, query: ChatApiMessageQuery): Promise<ChatApiMessagePage>
  sendMessage(conversationId: string, message: ChatApiSendMessage): Promise<ChatApiMessage>
}

/** `chat.message.deleted`: no body travels. */
export interface ChatApiMessageDeleted {
  messageId: string
  conversationId: string
  seq: number
  deletedAt: string
}

/** One realtime message as the hook reads it (the realtime client's `RealtimeMessage` fits). */
export interface ChatRealtimeMessage {
  type: string
  payload: unknown
  topic?: string
}

/**
 * The part of `@agrippa-io/realtime-client` the hook uses. A `RealtimeClient`
 * fits as it is; so does the portal's `createMockChatRealtime()`. The client
 * resumes its topics after a reconnect; the hook fills from history what the
 * resume could not replay.
 */
export interface ChatRealtimeSource {
  on(type: 'chat.*', handler: (message: ChatRealtimeMessage) => void): () => void
  subscribe(topic: string): Promise<{ unsubscribe(): void }>
  onTruncated?(handler: (info: { topic: string | null }) => void): () => void
  onStateChange?(handler: (state: string) => void): () => void
}

/** `sent` once the service has it (it has a `seq`); `pending` while in flight; `failed` until retried or discarded. */
export type ChatTimelineStatus = 'sent' | 'pending' | 'failed'

/**
 * One row of the timeline: a stored message, or an optimistic one with no
 * `messageId` or `seq` yet. `key` stays the same when a pending send is
 * confirmed, so a list does not remount the row. The shape fits the chat kit's
 * `MessageList` rows.
 */
export interface ChatTimelineItem {
  key: string
  messageId?: string
  clientMessageId: string
  seq?: number
  authorId: string
  body: string
  mentions: string[]
  createdAt: string
  editedAt: string | null
  deletedAt: string | null
  status: ChatTimelineStatus
  /** Why a `failed` send failed. */
  error?: string
}

/** An optimistic send the service has not confirmed. */
export interface ChatPendingMessage {
  clientMessageId: string
  authorId: string
  body: string
  mentions: string[]
  createdAt: string
  status: 'pending' | 'failed'
  error?: string
  /** How many times it has been sent (1 on the first send). */
  attempts: number
}
