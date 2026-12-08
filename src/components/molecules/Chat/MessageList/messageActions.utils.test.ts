import {
  EDIT_BODY_MAX,
  REPORT_REASON_MAX,
  actionErrorMessage,
  buildEdit,
  checkReason,
  hasAnyAction,
  messageActions,
} from './messageActions.utils'
import { ME, conversation, people } from '../storybook/chat.fixtures'

const all = { canEdit: true, canDelete: true, canReport: true, currentUserId: ME }
const [grace, mine, deleted] = conversation
const pending = conversation.find((m) => m.status === 'pending')!
const failed = conversation.find((m) => m.status === 'failed')!

describe('messageActions', () => {
  it('lets the author edit and delete their stored message, not report it', () => {
    expect(messageActions(mine, all)).toEqual({ edit: true, delete: true, report: false })
  })

  it('lets others report a message, and a moderator delete it', () => {
    expect(messageActions(grace, all)).toEqual({ edit: false, delete: false, report: true })
    expect(messageActions(grace, { ...all, canModerate: true })).toEqual({
      edit: false,
      delete: true,
      report: true,
    })
  })

  it('offers nothing on deleted, pending or failed messages', () => {
    const none = { edit: false, delete: false, report: false }
    for (const message of [deleted, pending, failed]) {
      expect(messageActions(message, { ...all, canModerate: true })).toEqual(none)
    }
  })

  it('offers only the actions the list has handlers for, and one report per message', () => {
    expect(messageActions(mine, { ...all, canEdit: false })).toEqual({
      edit: false,
      delete: true,
      report: false,
    })
    expect(messageActions(grace, { ...all, reported: true }).report).toBe(false)
    expect(messageActions(grace, { ...all, canReport: false }).report).toBe(false)
  })

  it('treats every message as someone else’s without a viewer', () => {
    expect(messageActions(mine, { ...all, currentUserId: undefined })).toEqual({
      edit: false,
      delete: false,
      report: true,
    })
  })

  it('says whether any action is offered', () => {
    expect(hasAnyAction({ edit: false, delete: false, report: false })).toBe(false)
    expect(hasAnyAction({ edit: false, delete: false, report: true })).toBe(true)
  })
})

describe('buildEdit', () => {
  it('keeps the body as typed and mentions the members named in it', () => {
    expect(buildEdit(' @Grace Hopper and @Nobody, see this ', people)).toEqual({
      edit: { body: ' @Grace Hopper and @Nobody, see this ', mentions: ['u-grace'] },
    })
  })

  it('refuses a blank or too long body', () => {
    expect(buildEdit('  \n ', people)).toEqual({ error: 'A message cannot be empty.' })
    expect(buildEdit('x'.repeat(EDIT_BODY_MAX + 1), people)).toEqual({
      error: `Keep it to ${EDIT_BODY_MAX} characters.`,
    })
    expect(buildEdit('abcd', people, 3)).toEqual({ error: 'Keep it to 3 characters.' })
  })
})

describe('checkReason', () => {
  it('trims the reason', () => {
    expect(checkReason('  spam  ')).toEqual({ reason: 'spam' })
  })

  it('refuses a blank or too long reason', () => {
    expect(checkReason('   ')).toEqual({ error: 'Say what is wrong with this message.' })
    expect(checkReason('x'.repeat(REPORT_REASON_MAX + 1))).toEqual({
      error: `Keep it to ${REPORT_REASON_MAX} characters.`,
    })
  })
})

describe('actionErrorMessage', () => {
  it('uses the error’s message, else the fallback', () => {
    expect(actionErrorMessage(new Error('Forbidden'), 'Try again.')).toBe('Forbidden')
    expect(actionErrorMessage(new Error(''), 'Try again.')).toBe('Try again.')
    expect(actionErrorMessage('nope', 'Try again.')).toBe('Try again.')
  })
})
