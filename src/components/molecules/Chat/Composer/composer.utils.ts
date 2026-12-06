import type { ChatPerson } from '../chat.types'

export interface MentionQuery {
  /** Index of the `@`. */
  start: number
  /** What has been typed after it. */
  query: string
}

const MAX_QUERY = 32

/**
 * The mention being typed at the caret: an `@` at the start or after
 * whitespace, followed by up to 32 characters with no line break. A query may
 * hold a space (`@Ada Lo`) so full names can be matched.
 */
export const findMentionQuery = (text: string, caret: number): MentionQuery | null => {
  for (let i = caret - 1; i >= 0 && caret - i <= MAX_QUERY + 1; i -= 1) {
    const char = text[i]
    if (char === '\n') return null
    if (char === '@') {
      if (i > 0 && !/\s/.test(text[i - 1])) return null
      const query = text.slice(i + 1, caret)
      if (query.startsWith(' ')) return null
      return { start: i, query }
    }
  }
  return null
}

/** People whose name, or a word of it, starts with the query (case-insensitive). */
export const matchPeople = (
  people: ChatPerson[],
  query: string,
  { exclude, limit = 6 }: { exclude?: string; limit?: number } = {},
): ChatPerson[] => {
  const q = query.toLowerCase()
  return people
    .filter((p) => p.id !== exclude)
    .filter((p) => {
      const name = p.name.toLowerCase()
      return name.startsWith(q) || name.split(/\s+/).some((word) => word.startsWith(q))
    })
    .slice(0, limit)
}

/** Replaces the typed `@query` with `@Name ` and puts the caret after it. */
export const insertMention = (
  text: string,
  { start, query }: MentionQuery,
  person: ChatPerson,
): { text: string; caret: number } => {
  const mention = `@${person.name} `
  const end = start + 1 + query.length
  const rest = text.slice(end).replace(/^ /, '')
  return { text: text.slice(0, start) + mention + rest, caret: start + mention.length }
}

/** The IDs of the chosen people whose `@Name` is still in the text, once each. */
export const mentionedIds = (text: string, chosen: ChatPerson[]): string[] => {
  const ids: string[] = []
  for (const person of chosen) {
    if (!ids.includes(person.id) && text.includes(`@${person.name}`)) ids.push(person.id)
  }
  return ids
}

/** A client message ID (chat-1 D2): a UUID where the platform has one. */
export const newClientMessageId = (): string => {
  const c = (globalThis as { crypto?: Crypto }).crypto
  if (c?.randomUUID) return c.randomUUID()
  return `cm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
