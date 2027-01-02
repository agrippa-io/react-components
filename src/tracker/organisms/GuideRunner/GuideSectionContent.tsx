import React, { useId, useState } from 'react'
import {
  Box,
  Breadcrumbs,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material'

import { ExternalLink, isHttpUrl } from '../../../components/atoms/ExternalLink'
import { TonePill } from '../../../components/atoms/TonePill'
import { CopyableCode } from '../../../components/molecules/CopyableCode'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import { MarkdownBlock } from '../../../components/molecules/MarkdownBlock'
import type { GuideOptionItem, GuideSectionItem } from '../../types/groupC'
import { ExpandTrigger, PILL_SX } from '../shared'
import { splitSectionBody } from './guide'

/** What a decision section needs to record its answer in the hand-back form. */
export interface DecisionBinding {
  value: string
  onChange: (value: string) => void
  disabled: boolean
}

/** A section's own content by kind (the hand-back fields are drawn by GuideRunner). */
export function GuideSectionContent({
  section,
  decision,
}: {
  section: GuideSectionItem
  decision: DecisionBinding | null
}) {
  const body = splitSectionBody(section.body)
  return (
    <Stack gap={1.25}>
      {section.kind === 'action' && <ActionContent section={section} />}
      {section.kind === 'command' && <CommandContent section={section} />}
      {section.kind === 'check' && <CheckContent section={section} />}
      {section.kind === 'decision' && <DecisionContent section={section} decision={decision} />}
      <MarkdownBlock source={body.main} />
      {body.collapsed.map((c) => (
        <Collapsed key={c.title} title={c.title} body={c.body} />
      ))}
    </Stack>
  )
}

function ActionContent({ section }: { section: GuideSectionItem }) {
  return (
    <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
      {section.uiPath?.length ? (
        <Breadcrumbs aria-label="Where to click" separator="›">
          {section.uiPath.map((p) => (
            <Typography key={p} component="span" sx={{ fontWeight: 500 }}>
              {p}
            </Typography>
          ))}
        </Breadcrumbs>
      ) : null}
      {section.url && (
        <ExternalLink href={section.url}>
          {isHttpUrl(section.url) ? 'Open ↗' : section.url}
        </ExternalLink>
      )}
    </Stack>
  )
}

function CommandContent({ section }: { section: GuideSectionItem }) {
  return (
    <>
      <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
        {section.runByUser ? (
          <TonePill sx={PILL_SX} tone="review" label="You run this" />
        ) : (
          <TonePill
            sx={PILL_SX}
            tone="plan"
            label={
              section.readOnly
                ? 'A walkthrough session may run this (read-only)'
                : 'A walkthrough session runs this'
            }
          />
        )}
        {section.secretInput && (
          <Typography variant="caption" color="text.secondary">
            Reads a secret from a file: run it in your terminal, nothing is pasted here (D14)
          </Typography>
        )}
      </Stack>
      <CopyableCode code={section.shell ?? ''} label="Command" />
      {section.expect && (
        <Typography variant="body2">
          <Box component="span" sx={{ fontWeight: 600 }}>
            Expect:{' '}
          </Box>
          <InlineMarkdown source={section.expect} />
        </Typography>
      )}
    </>
  )
}

function CheckContent({ section }: { section: GuideSectionItem }) {
  const progress = section.progress
  const bySession = progress?.by.kind === 'session'
  return (
    <>
      <CopyableCode code={section.probeText ?? ''} label="Check" />
      <Typography variant="body2">
        <Box component="span" sx={{ fontWeight: 600 }}>
          Expected:{' '}
        </Box>
        <InlineMarkdown
          source={
            section.expectStatus
              ? `${section.expect ?? ''} (HTTP ${section.expectStatus})`
              : (section.expect ?? '')
          }
        />
      </Typography>
      {bySession && progress && (
        <Typography variant="body2" data-testid="check-result" data-state={progress.state}>
          <Box component="span" sx={{ fontWeight: 600 }}>
            Last result ({progress.state === 'done' ? 'passed' : progress.state}):{' '}
          </Box>
          {progress.note ?? 'no output recorded'}
        </Typography>
      )}
    </>
  )
}

function DecisionContent({
  section,
  decision,
}: {
  section: GuideSectionItem
  decision: DecisionBinding | null
}) {
  const label = useId()
  const options = section.options ?? []
  const option = (o: GuideOptionItem) => (
    <Stack gap={0.25}>
      <Stack direction="row" gap={1} alignItems="center">
        <Typography component="span" sx={{ fontWeight: 500 }}>
          {o.label}
        </Typography>
        {o.recommended && <TonePill sx={PILL_SX} tone="done" label="Recommended" />}
      </Stack>
      {o.description && (
        <Typography variant="body2" color="text.secondary">
          <InlineMarkdown source={o.description} />
        </Typography>
      )}
    </Stack>
  )
  return (
    <>
      <Typography id={label} sx={{ fontWeight: 600 }}>
        <InlineMarkdown source={section.question ?? ''} />
      </Typography>
      {decision ? (
        <RadioGroup
          aria-labelledby={label}
          value={decision.value}
          onChange={(e) => decision.onChange(e.target.value)}
        >
          {options.map((o) => (
            <FormControlLabel
              key={o.value}
              value={o.value}
              disabled={decision.disabled}
              control={<Radio size="small" />}
              label={option(o)}
              sx={{ alignItems: 'flex-start', '& .MuiRadio-root': { pt: 0.25 } }}
            />
          ))}
        </RadioGroup>
      ) : (
        <Stack component="ul" aria-labelledby={label} gap={1} sx={{ m: 0, pl: 3 }}>
          {options.map((o) => (
            <li key={o.value}>{option(o)}</li>
          ))}
        </Stack>
      )}
    </>
  )
}

/** A `Troubleshooting` / `Rotation` part of a section: closed until asked for. */
function Collapsed({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <Box>
      <ExpandTrigger expanded={open} onToggle={() => setOpen(!open)} controls={id}>
        <Typography component="span" variant="body2" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
      </ExpandTrigger>
      {open && (
        <Box id={id} sx={{ pl: 2.5, pt: 0.75 }}>
          <MarkdownBlock source={body} />
        </Box>
      )}
    </Box>
  )
}
