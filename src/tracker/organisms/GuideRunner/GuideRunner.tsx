import React, { useId, useState, type ReactNode } from 'react'
import { Alert, Box, Button, Checkbox, Stack, Typography } from '@mui/material'

import { DeniedNote } from '../../../components/atoms/DeniedNote'
import { TonePill } from '../../../components/atoms/TonePill'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { MarkdownBlock } from '../../../components/molecules/MarkdownBlock'
import { TrackerLink } from '../../molecules/shared'
import type {
  GuideProgressItem,
  GuideRunnerProps,
  GuideSectionItem,
  GuideStateKey,
} from '../../types/groupC'
import { ExpandTrigger, PILL_SX } from '../shared'
import { GuideSectionContent } from './GuideSectionContent'
import { HandBackForm } from './HandBackForm'
import {
  currentSectionId,
  handBackErrors,
  handBackValues,
  isFinished,
  sectionFields,
} from './guide'

const WITHOUT_CONTENT: Record<GuideStateKey, string> = {
  pending: 'The guide is waiting to be written.',
  generating: 'The guide is being written.',
  ready: 'The guide has no sections.',
  stale: 'The guide is out of date and has no sections.',
  failed: 'The guide failed',
}

/**
 * A user step's guide as a checklist: its sections in order with a checkbox
 * each and the first one not done open; actions as a click path and an Open
 * link, commands and checks with Copy, decisions with the recommendation
 * marked, and the hand-back form, checked here like the service does (D14)
 * before it is sent. `inline` puts content (a walkthrough's input cards) at
 * the top of a section and opens it. Presentational: the caller reads and
 * writes the guide.
 */
export function GuideRunner({
  guide,
  stepStatus,
  stepResult,
  onProgress,
  progressError,
  onHandBack,
  handBack,
  deniedReason,
  inline = {},
  className,
}: GuideRunnerProps) {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const closed = stepStatus === 'done' || stepStatus === 'left_out'
  // Closed or not allowed: the guide still reads, nothing writes.
  const locked = closed || Boolean(deniedReason)
  const current = currentSectionId(guide.sections)
  const handBackSections = guide.sections.filter((s) => s.kind === 'handBack')
  const lastHandBack = handBackSections.at(-1)?.id

  const change = (name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== name)))
  }
  const submit = () => {
    const found = handBackErrors(guide.handBack, values)
    setErrors(found)
    if (Object.keys(found).length) {
      setOpen((o) => ({ ...o, ...Object.fromEntries(handBackSections.map((s) => [s.id, true])) }))
      return
    }
    onHandBack(handBackValues(guide.handBack, values))
  }
  const form = (fields: typeof guide.handBack, withSubmit: boolean) => (
    <HandBackForm
      fields={fields}
      values={values}
      errors={errors}
      onChange={change}
      disabled={locked}
      submit={
        withSubmit
          ? {
              onSubmit: submit,
              pending: handBack.pending,
              error: Object.keys(errors).length
                ? 'Not handed back: fix the fields marked above.'
                : handBack.error,
            }
          : null
      }
    />
  )
  const decisionField = (s: GuideSectionItem) =>
    s.kind === 'decision' && s.field && guide.handBack.some((f) => f.name === s.field)
      ? s.field
      : null

  return (
    <Stack gap={2} data-guide-state={guide.state} className={className}>
      {closed && (
        <Alert severity="success">
          Step {stepStatus === 'done' ? 'done' : 'left out'}
          {stepResult ? (
            <>
              : <InlineMarkdown source={stepResult} />
            </>
          ) : (
            '.'
          )}
        </Alert>
      )}
      {guide.state === 'stale' && (
        <Alert severity="warning" role="status">
          This guide is out of date{guide.failureReason ? `: ${guide.failureReason}` : ''}. Your
          progress is kept; a new version will replace it.
        </Alert>
      )}
      {guide.summary && <MarkdownBlock source={guide.summary} />}
      <Typography variant="caption" color="text.secondary">
        {[
          guide.sourceText,
          `Version ${guide.version}`,
          `${guide.progress.done} / ${guide.progress.total} sections done`,
        ]
          .filter(Boolean)
          .join(' · ')}
      </Typography>
      {guide.prerequisites.length > 0 && (
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Before you start
          </Typography>
          <Box component="ul" aria-label="Before you start" sx={{ m: 0, pl: 3 }}>
            {guide.prerequisites.map((p) => (
              <Typography key={p} component="li" variant="body2">
                <InlineMarkdown source={p} />
              </Typography>
            ))}
          </Box>
        </Box>
      )}
      {!closed && <DeniedNote reason={deniedReason} />}
      {progressError && (
        <Alert severity="error">Not saved: {progressError}. The tick was put back.</Alert>
      )}
      {!guide.sections.length && (
        <Alert severity={guide.state === 'failed' ? 'error' : 'info'}>
          {WITHOUT_CONTENT[guide.state]}
          {guide.state === 'failed' && guide.failureReason ? `: ${guide.failureReason}` : ''}
        </Alert>
      )}
      {guide.sections.length > 0 && (
        <Stack
          component="ol"
          aria-label="Guide sections"
          gap={1}
          sx={{ m: 0, p: 0, listStyle: 'none' }}
        >
          {guide.sections.map((s, i) => {
            const decisionName = decisionField(s)
            return (
              <SectionRow
                key={s.id}
                index={i}
                section={s}
                closed={locked}
                expanded={open[s.id] ?? (s.id === current || Boolean(inline[s.id]))}
                onToggle={(v) => setOpen((o) => ({ ...o, [s.id]: v }))}
                onProgress={onProgress}
              >
                {inline[s.id] && (
                  <Stack gap={1.5} sx={{ mb: 1.5 }} data-testid="section-inline">
                    {inline[s.id]}
                  </Stack>
                )}
                <GuideSectionContent
                  section={s}
                  decision={
                    decisionName
                      ? {
                          value: values[decisionName] ?? '',
                          onChange: (v) => change(decisionName, v),
                          disabled: locked,
                        }
                      : null
                  }
                />
                {s.kind === 'handBack' &&
                  form(sectionFields(s, guide.handBack), s.id === lastHandBack)}
              </SectionRow>
            )
          })}
        </Stack>
      )}
      {!handBackSections.length && guide.handBack.length > 0 && (
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
            Hand back
          </Typography>
          {form(guide.handBack, true)}
        </Box>
      )}
    </Stack>
  )
}

interface SectionRowProps {
  index: number
  section: GuideSectionItem
  closed: boolean
  expanded: boolean
  onToggle: (expanded: boolean) => void
  onProgress: GuideRunnerProps['onProgress']
  children: ReactNode
}

function SectionRow({
  index,
  section: s,
  closed,
  expanded,
  onToggle,
  onProgress,
  children,
}: SectionRowProps) {
  const id = useId()
  const state = s.progress?.state ?? 'todo'
  const finished = isFinished(state)
  return (
    <Box
      component="li"
      data-section={s.id}
      data-kind={s.kind}
      data-state={state}
      sx={(t) => ({ border: `1px solid ${t.palette.divider}`, borderRadius: 1, px: 1, py: 0.5 })}
    >
      <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
        <Checkbox
          size="small"
          checked={finished}
          disabled={closed}
          onChange={() => onProgress({ sectionId: s.id, state: finished ? 'todo' : 'done' })}
          inputProps={{ 'aria-label': `Done: ${s.title}` }}
        />
        <ExpandTrigger expanded={expanded} onToggle={() => onToggle(!expanded)} controls={id}>
          <Typography
            component="span"
            sx={{ fontWeight: 500, textDecoration: finished ? 'line-through' : 'none' }}
          >
            {index + 1}. {s.title}
          </Typography>
        </ExpandTrigger>
        {s.optional && <TonePill sx={PILL_SX} tone="out" label="Optional" />}
        {state === 'failed' && <TonePill sx={PILL_SX} tone="blocked" label="Failed" />}
        {state === 'skipped' && <TonePill sx={PILL_SX} tone="out" label="Skipped" />}
        {s.progress && <By progress={s.progress} />}
        {s.optional && !finished && !closed && (
          <Button size="small" onClick={() => onProgress({ sectionId: s.id, state: 'skipped' })}>
            Skip
          </Button>
        )}
      </Stack>
      {expanded && (
        <Box id={id} sx={{ pl: 5.5, pr: 1, pb: 1.25, pt: 0.5 }}>
          {children}
        </Box>
      )}
    </Box>
  )
}

/** Who moved the section: a walkthrough session (linked) or a person. */
function By({ progress }: { progress: GuideProgressItem }) {
  return (
    <Typography variant="caption" color="text.secondary" data-testid="progress-by">
      {progress.by.kind === 'session' ? (
        <>
          by <TrackerLink to={progress.by.href}>walkthrough session</TrackerLink>
        </>
      ) : (
        `by ${progress.by.label}`
      )}
    </Typography>
  )
}
