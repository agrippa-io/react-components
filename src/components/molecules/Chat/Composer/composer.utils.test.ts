import {
  findMentionQuery,
  insertMention,
  matchPeople,
  mentionedIds,
  newClientMessageId,
} from './composer.utils'
import { people } from '../storybook/chat.fixtures'

describe('findMentionQuery', () => {
  it('finds the @ being typed at the caret', () => {
    expect(findMentionQuery('@', 1)).toEqual({ start: 0, query: '' })
    expect(findMentionQuery('hi @gra', 7)).toEqual({ start: 3, query: 'gra' })
    expect(findMentionQuery('hi @Ada Lo', 10)).toEqual({ start: 3, query: 'Ada Lo' })
  })

  it('ignores an @ inside a word, after a line break, or with a space first', () => {
    expect(findMentionQuery('me@example', 10)).toBeNull()
    expect(findMentionQuery('@ada\nhello', 10)).toBeNull()
    expect(findMentionQuery('@ ada', 5)).toBeNull()
    expect(findMentionQuery('no mention', 10)).toBeNull()
    expect(findMentionQuery(`@${'x'.repeat(40)}`, 41)).toBeNull()
  })
})

describe('matchPeople', () => {
  it('matches the start of the name or of any word', () => {
    expect(matchPeople(people, 'ho').map((p) => p.id)).toEqual(['u-grace'])
    expect(matchPeople(people, 'A').map((p) => p.id)).toEqual(['u-ada', 'u-alan'])
    expect(matchPeople(people, 'ada lo').map((p) => p.id)).toEqual(['u-ada'])
  })

  it('leaves out the viewer and caps the list', () => {
    expect(matchPeople(people, '', { exclude: 'u-ada', limit: 2 }).map((p) => p.id)).toEqual([
      'u-grace',
      'u-alan',
    ])
  })
})

describe('insertMention', () => {
  it('replaces the query with the name and a space', () => {
    expect(insertMention('hi @gr', { start: 3, query: 'gr' }, people[1])).toEqual({
      text: 'hi @Grace Hopper ',
      caret: 17,
    })
    expect(insertMention('@gr there', { start: 0, query: 'gr' }, people[1])).toEqual({
      text: '@Grace Hopper there',
      caret: 14,
    })
  })
})

describe('mentionedIds', () => {
  it('keeps the chosen people still named in the text, once each', () => {
    expect(
      mentionedIds('@Grace Hopper and @Grace Hopper', [people[1], people[1], people[2]]),
    ).toEqual(['u-grace'])
  })
})

describe('newClientMessageId', () => {
  it('uses randomUUID, or falls back without it', () => {
    expect(newClientMessageId()).toMatch(/^[0-9a-f-]{36}$/)
    const original = globalThis.crypto
    Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true })
    try {
      expect(newClientMessageId()).toMatch(/^cm-/)
    } finally {
      Object.defineProperty(globalThis, 'crypto', { value: original, configurable: true })
    }
  })
})
