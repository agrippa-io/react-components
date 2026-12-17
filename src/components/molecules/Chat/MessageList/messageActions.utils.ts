import type { ChatMessageView, ChatPerson } from '../chat.types'
import { mentionedIds } from '../Composer/composer.utils'

/** Longest message body the service takes (`MESSAGE_BODY_MAX`). */
export const EDIT_BODY_MAX = 4000

/** Longest report reason the service takes (`REASON_MAX` of the moderation routes). */
export const REPORT_REASON_MAX = 1000

/** Which per-message actions the viewer gets on a message. */
export interface MessageActionSet {
  edit: boolean
  delete: boolean
  report: boolean
}

export interface MessageActionOptions {
  currentUserId?: string
  /** The viewer is a conversation admin (`can_moderate`): they may delete anyone's message. */
  canModerate?: boolean
  /** The viewer has already reported this message here. */
  reported?: boolean
  canEdit: boolean
  canDelete: boolean
  canReport: boolean
}

/**
 * The actions offered on a message. Only a stored message (it has a `seq`, it
 * is `sent` and not deleted) has any: its author may edit and delete it, a
 * conversation admin may delete it too, and anyone else may report it once.
 * `canEdit`, `canDelete` and `canReport` say whether the list was given the
 * handler at all.
 */
export const messageActions = (
  message: ChatMessageView,
  options: MessageActionOptions,
): MessageActionSet => {
  const stored =
    message.seq !== undefined && (message.status ?? 'sent') === 'sent' && !message.deletedAt
  const own = options.currentUserId !== undefined && message.authorId === options.currentUserId
  return {
    edit: stored && own && options.canEdit,
    delete: stored && (own || Boolean(options.canModerate)) && options.canDelete,
    report: stored && !own && !options.reported && options.canReport,
  }
}

export const hasAnyAction = (actions: MessageActionSet): boolean =>
  actions.edit || actions.delete || actions.report

/** An edit as `PATCH …/messages/:seq` takes it: the new body and who it mentions. */
export interface MessageEdit {
  body: string
  mentions: string[]
}

/**
 * The edit to send for a draft, or why it cannot be sent. The body is kept as
 * typed (the service stores it as sent); it must not be blank or over the
 * limit. Mentions are the members whose `@Name` is in the new body.
 */
export const buildEdit = (
  draft: string,
  people: ChatPerson[],
  maxLength: number = EDIT_BODY_MAX,
): { edit: MessageEdit } | { error: string } => {
  if (draft.trim().length === 0) return { error: 'A message cannot be empty.' }
  if (draft.length > maxLength) return { error: `Keep it to ${maxLength} characters.` }
  return { edit: { body: draft, mentions: mentionedIds(draft, people) } }
}

/** A report reason, trimmed, or why it cannot be sent. */
export const checkReason = (
  reason: string,
  maxLength: number = REPORT_REASON_MAX,
): { reason: string } | { error: string } => {
  const trimmed = reason.trim()
  if (trimmed.length === 0) return { error: 'Say what is wrong with this message.' }
  if (trimmed.length > maxLength) return { error: `Keep it to ${maxLength} characters.` }
  return { reason: trimmed }
}

/** A failed action's message for the viewer. */
export const actionErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message ? error.message : fallback
