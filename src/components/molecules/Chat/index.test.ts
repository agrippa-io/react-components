import * as root from '../../../index'
import * as chatUi from './index'

// The chat UI kit is published twice: from the package root and as the
// `@agrippa-io/react-components/chat/ui` subpath (this barrel, a separate Vite
// entry). Both must carry the same components and helpers.
describe('Chat UI exports', () => {
  const names = [
    'ConversationList',
    'MessageList',
    'MessageItem',
    'formatReaders',
    'MessageActionsMenu',
    'MessageEditor',
    'DeleteMessageDialog',
    'ReportMessageDialog',
    'messageActions',
    'hasAnyAction',
    'buildEdit',
    'checkReason',
    'actionErrorMessage',
    'EDIT_BODY_MAX',
    'REPORT_REASON_MAX',
    'Composer',
    'buildMessageRows',
    'orderMessages',
    'toDayKey',
    'formatDayLabel',
    'formatMessageTime',
    'splitMentions',
    'personInitials',
    'findMentionQuery',
    'matchPeople',
    'insertMention',
    'mentionedIds',
    'newClientMessageId',
    'MAX_UNREAD',
    'unreadCount',
    'formatUnread',
    'conversationInitials',
    'previewText',
    'formatConversationTime',
    'sortConversations',
    'conversationLabel',
    'computeVirtualRange',
    'rowOffsets',
  ] as const

  it.each(names)('the chat/ui subpath exports %s', (name) => {
    expect(chatUi[name]).toBeDefined()
  })

  it.each(names)('the package root exports the same %s', (name) => {
    expect((root as Record<string, unknown>)[name]).toBe(chatUi[name])
  })
})
