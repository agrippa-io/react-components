import { useEffect, useMemo, useSyncExternalStore } from 'react'

import {
  createChatController,
  type ChatController,
  type ChatControllerOptions,
  type ChatSnapshot,
} from './chatController'

export type UseChatOptions = ChatControllerOptions

export interface UseChatResult extends ChatSnapshot {
  /** Load the page of messages before the oldest held. */
  loadOlder: ChatController['loadOlder']
  /** Show a message at once and send it; returns its client message id. */
  send: ChatController['send']
  /** Send a failed message again under the same client message id. */
  retry: ChatController['retry']
  /** Drop a failed message. */
  discard: ChatController['discard']
  /** Reload after a failed first load, or catch up from history now. */
  resync: ChatController['resync']
}

/**
 * One conversation's timeline, headless: ordered by `seq`, deduped by client
 * message id, with optimistic sends, resume and gap fill. No DOM, so web and
 * React Native share it.
 *
 * A new controller starts when `conversationId`, `userId`, `api`, `realtime`
 * or `pageSize` change, so keep `api` and `realtime` stable (module scope or
 * `useMemo`).
 *
 * ```tsx
 * const chat = useChat({ conversationId, userId: me.id, api: chatApi, realtime })
 * <MessageList items={chat.items} hasOlder={chat.hasOlder} onLoadOlder={chat.loadOlder}
 *   onRetry={chat.retry} />
 * <Composer onSend={(body, mentions) => chat.send(body, { mentions })} />
 * ```
 */
export const useChat = (options: UseChatOptions): UseChatResult => {
  const { conversationId, userId, api, realtime, pageSize, catchUpOnReconnect, generateId, now } =
    options
  const controller = useMemo(
    () =>
      createChatController({
        conversationId,
        userId,
        api,
        realtime,
        pageSize,
        catchUpOnReconnect,
        generateId,
        now,
      }),
    [conversationId, userId, api, realtime, pageSize],
  )

  useEffect(() => {
    controller.start()
    return () => controller.stop()
  }, [controller])

  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  )

  return useMemo(
    () => ({
      ...snapshot,
      loadOlder: controller.loadOlder,
      send: controller.send,
      retry: controller.retry,
      discard: controller.discard,
      resync: controller.resync,
    }),
    [snapshot, controller],
  )
}
