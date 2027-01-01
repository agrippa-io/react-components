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

describe('run and merge labels', () => {
  it('maps run and job states, groups and merge states', async () => {
    const l = await import('./labels')
    expect(l.RUN_STATE_LABEL.failed).toEqual({ label: 'Failed', tone: 'blocked' })
    expect(l.JOB_STATE_LABEL.pending.tone).toBe('plan')
    expect(l.RUN_GROUPS.map((g) => l.RUN_GROUP_LABEL[g])).toEqual([
      'Blocked',
      'Running',
      'Idle',
      'Complete',
    ])
    expect(l.MERGE_STATE_LABEL.waiting_checks).toBe('Waiting for checks')
    expect(l.MERGE_STATE_TONE.unknown).toBe('plan')
  })

  it('says something only for a mode that does not merge by the graph', async () => {
    const { mergeModeNotice } = await import('./labels')
    expect(mergeModeNotice('on')).toBeNull()
    expect(mergeModeNotice('observe')).toMatch(/on observe/)
    expect(mergeModeNotice('off')).toMatch(/is off/)
  })
})

describe('run formats', () => {
  it('reads time since, durations, spans and job summaries', async () => {
    const f = await import('./format')
    const now = Date.parse('2026-01-15T12:00:00Z')
    expect(f.since('2026-01-15T11:55:00Z', now)).toBe('5m ago')
    expect(f.since('2026-01-15T09:00:00Z', now)).toBe('3h ago')
    expect(f.since('2026-01-12T12:00:00Z', now)).toBe('3d ago')
    expect(f.since('2026-01-16T12:00:00Z', now)).toBe('0m ago')
    expect(f.formatRunDuration(45_000)).toBe('45s')
    expect(f.formatRunDuration(12 * 60_000)).toBe('12m')
    expect(f.formatRunDuration(65 * 60_000)).toBe('1h 05m')
    expect(f.formatRunDuration(51 * 3_600_000)).toBe('2d 3h')
    expect(f.formatSpan(40)).toBe('40 s')
    expect(f.formatSpan(12 * 60)).toBe('12 min')
    expect(f.formatSpan(65 * 60)).toBe('1 h 05 min')
    expect(f.jobSummary({ pending: 0, running: 0, finished: 0, failed: 0 })).toBe('No jobs yet')
    expect(f.jobSummary({ pending: 1, running: 1, finished: 3, failed: 1 })).toBe(
      '3/6 jobs finished · 1 running · 1 failed · 1 pending',
    )
    expect(f.jobSummary({ pending: 0, running: 0, finished: 2, failed: 0 })).toBe(
      '2/2 jobs finished',
    )
  })
})
