import React, { useContext } from 'react'
import {
  Box,
  Button,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Skeleton,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material'

import { uiProps } from '../../atoms/Ui'
import { ErrorState } from '../../molecules/ErrorState'
import { DesignSystemContext } from '../../../provider'

/** One checklist entry, as a plain view model: the app maps its milestones to this. */
export interface OnboardingChecklistItem {
  key: string
  title: string
  /** What to do, shown while the item is open. */
  hint?: string
  /** Shown while the item is done, e.g. `Done 3 Jan`. Default: `Done`. */
  doneText?: string
  done: boolean
  /** The link that completes an open item; the provider's link component renders it. */
  action?: { label: string; to: string }
}

export interface OnboardingChecklistProps {
  /** The element id (`data-ui`); the default names the component. */
  ui?: string
  items: OnboardingChecklistItem[]
  /** `loading` shows a skeleton, `error` the retry state. Default `ready`. */
  status?: 'loading' | 'ready' | 'error'
  onRetry?: () => void
  /** Render nothing once every item is done (a dashboard). */
  hideWhenComplete?: boolean
  title?: string
  completeText?: string
  sx?: SxProps<Theme>
  className?: string
}

/** The "Get started" card: progress, each step with its state and the link that completes it. The same in every app. */
export function OnboardingChecklist({
  items,
  status = 'ready',
  onRetry,
  hideWhenComplete = false,
  title = 'Get started',
  completeText = 'You’re all set.',
  ui,
  sx,
  className,
}: OnboardingChecklistProps) {
  const { linkComponent: Link } = useContext(DesignSystemContext)
  const ready = status === 'ready'
  const done = items.filter((i) => i.done).length
  const complete = items.length > 0 && done === items.length
  if (hideWhenComplete && complete && ready) return null

  return (
    <Paper
      {...uiProps(ui ?? 'onboarding-checklist')}
      component="section"
      aria-label="Onboarding checklist"
      variant="outlined"
      className={className}
      sx={[{ p: 2 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Typography variant="h6" component="h2">
        {title}
      </Typography>
      {ready && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {done} of {items.length} steps complete
          </Typography>
          <LinearProgress
            variant="determinate"
            value={items.length === 0 ? 0 : (done / items.length) * 100}
            aria-label="Onboarding progress"
            sx={{ mb: 1, borderRadius: 1 }}
          />
        </>
      )}
      {status === 'loading' && (
        <Skeleton variant="rectangular" height={160} data-testid="onboarding-checklist-loading" />
      )}
      {status === 'error' && (
        <ErrorState
          dense
          title="Couldn’t load your progress"
          message="Your progress could not be read. Please try again."
          onRetry={onRetry}
        />
      )}
      {ready && (
        <List disablePadding>
          {items.map((item) => (
            <ListItem
              key={item.key}
              disableGutters
              data-milestone={item.key}
              data-reached={String(item.done)}
              secondaryAction={
                !item.done && item.action ? (
                  <Link to={item.action.to} style={{ textDecoration: 'none' }}>
                    <Button component="span" size="small" variant="outlined">
                      {item.action.label}
                    </Button>
                  </Link>
                ) : undefined
              }
              sx={{ pr: !item.done && item.action ? 20 : 0 }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Box
                  component="span"
                  role="img"
                  aria-label={item.done ? 'Reached' : 'Not reached'}
                  sx={{
                    color: item.done ? 'success.main' : 'text.disabled',
                    fontSize: 20,
                    lineHeight: 1,
                  }}
                >
                  {item.done ? '●' : '○'}
                </Box>
              </ListItemIcon>
              <ListItemText
                primary={item.title}
                secondary={item.done ? (item.doneText ?? 'Done') : item.hint}
                primaryTypographyProps={{ fontWeight: 500 }}
              />
            </ListItem>
          ))}
        </List>
      )}
      {ready && complete && (
        <Box sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {completeText}
          </Typography>
        </Box>
      )}
    </Paper>
  )
}
