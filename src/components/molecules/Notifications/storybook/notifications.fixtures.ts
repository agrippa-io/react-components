import type { NotificationItem } from '../notifications.utils'

/** The time the stories measure from, so their times stay stable. */
export const STORY_NOW = '2026-12-05T12:00:00.000Z'
export const STORY_TIME = { now: STORY_NOW, locale: 'en-US', timeZone: 'UTC' }

export const ORG_ID = 'org-acme'

const minutesAgo = (m: number): string => new Date(Date.parse(STORY_NOW) - m * 60_000).toISOString()

/**
 * Inbox rows shaped like the portal's notification mocks (react-dev-portal
 * `src/api/mocks/platform/notifications.ts`, notifications-live-1 3.1): the
 * same templates, titles and links, newest first. Five are unread; the
 * welcome row has no link; the newsletter links off-site.
 */
export const NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-10',
    templateKey: 'invoice.paid',
    organizationId: ORG_ID,
    title: 'Invoice INV-1030 paid',
    body: 'Invoice INV-1030 for $375.00 was paid.',
    data: { number: 'INV-1030', link: '/billing/invoices/inv-1030' },
    readAt: null,
    createdAt: minutesAgo(2),
  },
  {
    id: 'n-9',
    templateKey: 'chat.mention',
    organizationId: ORG_ID,
    title: 'Ada Lovelace mentioned you',
    body: 'Ada Lovelace mentioned you in #release: "Can you look at build 29?"',
    data: { conversationPath: '/chat/release' },
    readAt: null,
    createdAt: minutesAgo(38),
  },
  {
    id: 'n-8',
    templateKey: 'invoice.payment_failed',
    organizationId: ORG_ID,
    title: 'Payment failed for INV-1028',
    body: 'We could not charge the card ending 4242 for invoice INV-1028. Update the payment method to keep the subscription active.',
    data: { link: '/billing/payment-methods' },
    readAt: null,
    createdAt: minutesAgo(75),
  },
  {
    id: 'n-7',
    templateKey: 'experiment.concluded',
    organizationId: ORG_ID,
    title: 'Experiment checkout-27 concluded',
    body: 'The treatment variant won with 4.2% lift.',
    data: { experimentPath: '/experiments/checkout-27' },
    readAt: null,
    createdAt: minutesAgo(5 * 60),
  },
  {
    id: 'n-6',
    templateKey: 'user.welcome',
    organizationId: null,
    title: 'Welcome, Grace',
    body: 'Your account is ready. Start by creating an organization.',
    data: { firstName: 'Grace' },
    readAt: null,
    createdAt: minutesAgo(9 * 60),
  },
  {
    id: 'n-5',
    templateKey: 'product.newsletter',
    organizationId: ORG_ID,
    title: 'What is new this month',
    body: 'Live notifications, a preference center and faster dashboards.',
    data: { link: 'https://agrippa.io/blog/2026-12' },
    readAt: minutesAgo(20 * 60),
    createdAt: minutesAgo(26 * 60),
  },
  {
    id: 'n-4',
    templateKey: 'product.tips',
    organizationId: ORG_ID,
    title: 'Tip: filter your inbox',
    body: 'Show only unread notifications with the filter at the top of the inbox.',
    data: { link: '/inbox?unread=true' },
    readAt: minutesAgo(3 * 24 * 60),
    createdAt: minutesAgo(3 * 24 * 60 + 30),
  },
  {
    id: 'n-3',
    templateKey: 'invoice.paid',
    organizationId: ORG_ID,
    title: 'Invoice INV-1003 paid',
    body: 'Invoice INV-1003 for $37.50 was paid.',
    data: { link: '/billing/invoices/inv-1003' },
    readAt: minutesAgo(12 * 24 * 60),
    createdAt: minutesAgo(12 * 24 * 60 + 20),
  },
]

/** How many of NOTIFICATIONS are unread. */
export const UNREAD_COUNT = NOTIFICATIONS.filter((n) => n.readAt === null).length

/** A live arrival (`notify.created`), `secondsAfter` STORY_NOW. */
export const arrival = (n: number, secondsAfter = 0): NotificationItem => ({
  id: `live-${n}`,
  templateKey: 'chat.mention',
  organizationId: ORG_ID,
  title: n % 2 ? 'Ada Lovelace mentioned you' : `Invoice INV-${1100 + n} paid`,
  body:
    n % 2
      ? `Ada Lovelace mentioned you in #release: "Can you look at build ${100 + n}?"`
      : `Invoice INV-${1100 + n} for $${(n * 12.5).toFixed(2)} was paid.`,
  data: { link: n % 2 ? '/chat/release' : `/billing/invoices/inv-${1100 + n}` },
  readAt: null,
  createdAt: new Date(Date.parse(STORY_NOW) + secondsAfter * 1000).toISOString(),
})
