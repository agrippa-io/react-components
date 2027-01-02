import React from 'react'
import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material'

import { DeniedNote } from '../../../components/atoms/DeniedNote'
import { InlineMarkdown } from '../../../components/molecules/InlineMarkdown'
import type { ThemeTokens } from '../../../theme/definition'
import type { SettingsPanelProps } from '../../types/groupC'
import { SettingRow } from '../../molecules/SettingRow'
import { AUTO_MERGE_KEYS, describeAutoMerge, groupSettings } from './settingGroups'

export type { SettingsPanelProps }

const tokens = (t: unknown) => (t as { tokens?: ThemeTokens }).tokens

const AUTO_MERGE_LABELS: Record<(typeof AUTO_MERGE_KEYS)[number], string> = {
  autoMerge: 'Auto-merge',
  adminMerge: 'Merge with --admin',
}

const card = { p: 2.5, display: 'flex', flexDirection: 'column', gap: 1 } as const

/**
 * Every setting of one scope: the auto-merge card first (`autoMerge` and
 * `adminMerge`, with what the policy does here once the human gate is applied),
 * then the rest grouped by topic, each showing where its value comes from.
 * Stored rows the service skipped are listed so they can be removed.
 */
export function SettingsPanel({
  view,
  loading = false,
  loadError,
  onSet,
  onUnset,
  pendingKey = null,
  error = null,
  deniedReason = null,
  globalSettingsHref,
  className,
}: SettingsPanelProps) {
  if (loading)
    return (
      <Stack alignItems="center" py={4}>
        <CircularProgress aria-label="Loading settings" />
      </Stack>
    )
  if (loadError) return <Alert severity="error">Could not load the settings: {loadError}</Alert>
  if (!view) return null
  const row = (key: string) => view.settings.find((e) => e.key === key)
  const rowProps = { view, onSet, onUnset, disabled: !!deniedReason, globalSettingsHref }
  const on = view.policy.autoMerge
  const ignoredHere = view.ignored.filter((i) => i.scope === view.scope)
  return (
    <Stack gap={2.5} className={className}>
      <DeniedNote reason={deniedReason} />
      {error && (
        <Alert severity="error" role="alert">
          Could not save: {error}
        </Alert>
      )}
      <Paper component="section" aria-label="Auto-merge" sx={card}>
        <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
          <Typography variant="h3" sx={{ fontSize: 18, fontWeight: 600 }}>
            Auto-merge
          </Typography>
          <Box
            component="span"
            data-testid="auto-merge-state"
            sx={(t) => {
              const s = tokens(t)?.status?.[on ? 'done' : 'plan']
              return {
                px: 1,
                py: 0.5,
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                lineHeight: 1,
                color: s?.main,
                backgroundColor: s?.background,
              }
            }}
          >
            {on ? 'on' : view.policy.gated ? 'off · human gate' : 'off'}
          </Box>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          <InlineMarkdown source={describeAutoMerge(view)} />
        </Typography>
        <Box>
          {AUTO_MERGE_KEYS.map((key) => {
            const entry = row(key)
            return (
              entry && (
                <SettingRow
                  key={key}
                  entry={entry}
                  label={AUTO_MERGE_LABELS[key]}
                  pending={pendingKey === key}
                  {...rowProps}
                />
              )
            )
          })}
        </Box>
      </Paper>
      {groupSettings(view.settings).map((group) => (
        <Paper key={group.title} component="section" aria-label={group.title} sx={card}>
          <Typography variant="h3" sx={{ fontSize: 18, fontWeight: 600 }}>
            {group.title}
          </Typography>
          <Box>
            {group.entries.map((entry) => (
              <SettingRow
                key={entry.key}
                entry={entry}
                pending={pendingKey === entry.key}
                {...rowProps}
              />
            ))}
          </Box>
        </Paper>
      ))}
      {view.ignored.length > 0 && (
        <Alert severity="warning">
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            Stored values the service skipped:
          </Typography>
          <Stack component="ul" gap={0.5} sx={{ m: 0, pl: 2.5 }}>
            {view.ignored.map((i) => (
              <li key={`${i.scope}:${i.key}`}>
                <code>{i.key}</code> ({i.scope}): {i.error}
                {ignoredHere.includes(i) && (
                  <Button
                    size="small"
                    sx={{ ml: 1 }}
                    disabled={!!deniedReason || pendingKey === i.key}
                    onClick={() => onUnset(i.key)}
                    aria-label={`Remove ${i.key}`}
                  >
                    Remove
                  </Button>
                )}
              </li>
            ))}
          </Stack>
        </Alert>
      )}
    </Stack>
  )
}
