import { describe, expect, it } from 'vitest'

import { CATEGORY_LABEL, PRIORITY_PILL, STATUS_PILL, scoreTone } from './labels'
import {
  formatDate,
  formatDateTime,
  formatDurationExact,
  formatProductivity,
  productivity,
  proposalProgressPercent,
  proposalProgressText,
} from './format'

describe('labels', () => {
  it('maps every status, priority and category', () => {
    expect(STATUS_PILL.in_progress).toEqual({ label: 'In progress', tone: 'wip' })
    expect(Object.keys(STATUS_PILL)).toHaveLength(6)
    expect(PRIORITY_PILL.high.tone).toBe('out')
    expect(CATEGORY_LABEL.testing).toBe('Testing')
  })
  it('tones a score', () => {
    expect([scoreTone(80), scoreTone(50), scoreTone(49)]).toEqual(['done', 'wip', 'out'])
  })
})

describe('format', () => {
  it('formats dates', () => {
    expect(formatDate('2026-11-21T12:00:00Z')).toMatch(/2026/)
    expect(formatDateTime('2026-11-21T12:00:00Z')).toMatch(/2026/)
  })
  it('formats durations', () => {
    expect(formatDurationExact(0)).toBe('0m')
    expect(formatDurationExact(83)).toBe('1h 23m')
    expect(formatDurationExact(-2963)).toBe('2d 1h 23m')
  })
  it('computes productivity', () => {
    expect(productivity({ estimated: 100, actual: 60 })).toBeCloseTo(1.667, 2)
    expect(productivity({ estimated: 0, actual: 60 })).toBeNull()
    expect(formatProductivity(1.664)).toBe('1.7x')
    expect(formatProductivity(null)).toBe('—')
  })
  it('words and measures proposal progress', () => {
    expect(proposalProgressText(null)).toBe('Starting the audit…')
    expect(proposalProgressText({ phase: 'queued', done: 0, total: 0, current: null })).toBe(
      'Starting the audit…',
    )
    expect(proposalProgressText({ phase: 'saving', done: 0, total: 0, current: null })).toBe(
      'Saving the report…',
    )
    expect(proposalProgressText({ phase: 'scanning', done: 2, total: 4, current: 'repo' })).toBe(
      'Scanning repos · 2 of 4 · repo',
    )
    expect(proposalProgressText({ phase: 'auditing', done: 0, total: 0, current: null })).toBe(
      'Running checks',
    )
    expect(proposalProgressPercent(null)).toBeNull()
    expect(proposalProgressPercent({ phase: 'saving', done: 0, total: 0, current: null })).toBe(100)
    expect(
      proposalProgressPercent({ phase: 'scanning', done: 0, total: 0, current: null }),
    ).toBeNull()
    expect(proposalProgressPercent({ phase: 'scanning', done: 2, total: 4, current: null })).toBe(
      25,
    )
    expect(proposalProgressPercent({ phase: 'auditing', done: 9, total: 4, current: null })).toBe(
      100,
    )
  })
})
