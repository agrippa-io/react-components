import React, { useState } from 'react'
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  LinearProgress,
  ListSubheader,
  Popover,
  Stack,
  SvgIcon,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  type SvgIconProps,
} from '@mui/material'
import type {
  LiveCrumbItem,
  LiveRowItem,
  LiveSessionsMenuProps,
  SessionControlModel,
} from '../../types/groupC'
import { commandRefusal } from '../SessionActions/sessionRules'
import { monoFont, SESSION_STATE_PILL, TrackerLink } from '../shared'

const PauseIcon = (p: SvgIconProps) => (
  <SvgIcon {...p}>
    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
  </SvgIcon>
)
const PlayIcon = (p: SvgIconProps) => (
  <SvgIcon {...p}>
    <path d="M8 5v14l11-7z" />
  </SvgIcon>
)
const StopIcon = (p: SvgIconProps) => (
  <SvgIcon {...p}>
    <path d="M6 6h12v12H6z" />
  </SvgIcon>
)

const mono = { fontFamily: monoFont }

function CrumbLink({ crumb, onClose }: { crumb: LiveCrumbItem; onClose: () => void }) {
  return (
    <TrackerLink to={crumb.href} color="inherit" onClick={onClose} sx={{ fontSize: 12 }}>
      <Box component="span" sx={{ ...mono, fontWeight: 600 }}>
        {crumb.key}
      </Box>
      {crumb.title && (
        <Box component="span" sx={{ ml: 0.5 }}>
          {crumb.title}
        </Box>
      )}
    </TrackerLink>
  )
}

const crumbText = (crumbs: LiveCrumbItem[]) =>
  crumbs.map((c) => (c.title ? `${c.key} ${c.title}` : c.key)).join(' › ')

interface RowProps {
  row: LiveRowItem
  pending: boolean
  onClose: () => void
  onControl: (c: SessionControlModel) => void
  onStop: (row: LiveRowItem) => void
  /** Why the user may not control it, or `null`. */
  denied: string | null
}

function Row({ row, pending, onClose, onControl, onStop, denied }: RowProps) {
  const { crumbs, progress, description } = row
  const paused = row.state === 'paused'
  const toggle = paused ? 'resume' : 'pause'
  const toggleRefusal = denied ?? commandRefusal(toggle, row.state)
  const stopRefusal = denied ?? commandRefusal('stop', row.state)
  const where = crumbText(crumbs)
  const tip = (
    <>
      <Box sx={{ fontWeight: 600 }}>{where}</Box>
      <Box
        sx={{
          mt: 0.5,
          whiteSpace: 'pre-line',
          maxHeight: 240,
          overflow: 'hidden',
          fontStyle: description ? undefined : 'italic',
        }}
      >
        {description ?? 'No description'}
      </Box>
    </>
  )
  return (
    <Stack
      component="li"
      direction="row"
      alignItems="center"
      gap={1}
      aria-label={`${row.role} session: ${where}`}
      data-testid="live-session-row"
      sx={{ px: 2, py: 1, listStyle: 'none', borderTop: 1, borderColor: 'divider' }}
    >
      <Tooltip
        title={tip}
        placement="left"
        enterDelay={400}
        slotProps={{ tooltip: { sx: { maxWidth: 360 } } }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }} data-testid="live-session-summary">
          <Breadcrumbs
            separator="›"
            maxItems={3}
            sx={{
              '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' },
              '& .MuiBreadcrumbs-li': {
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              },
              '& .MuiBreadcrumbs-li:last-of-type': { flexShrink: 0.2 },
            }}
          >
            {crumbs.map((c) => (
              <CrumbLink key={c.level} crumb={c} onClose={onClose} />
            ))}
          </Breadcrumbs>
          <Stack direction="row" alignItems="center" gap={1} sx={{ mt: 0.5 }}>
            <LinearProgress
              variant={progress ? 'determinate' : 'indeterminate'}
              value={progress?.percent ?? 0}
              aria-label={progress ? `Progress: ${progress.label}` : 'Progress loading'}
              sx={{ flex: 1, height: 5, borderRadius: 3 }}
            />
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
            >
              {progress ? `${progress.label} · ${progress.percent}%` : '…'}
            </Typography>
          </Stack>
          <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.25 }}>
            {SESSION_STATE_PILL[row.state].label}
            {row.stateReason ? ` · ${row.stateReason}` : ''}
            {' · '}
            <TrackerLink to={row.transcriptHref} onClick={onClose}>
              transcript
            </TrackerLink>
          </Typography>
        </Box>
      </Tooltip>
      <Tooltip title={toggleRefusal ?? (paused ? 'Resume' : 'Pause')}>
        <span>
          <IconButton
            size="small"
            aria-label={paused ? 'Resume' : 'Pause'}
            disabled={pending || toggleRefusal !== null}
            onClick={() => onControl({ sessionId: row.sessionId, kind: toggle })}
          >
            {paused ? <PlayIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={stopRefusal ?? 'Terminate'}>
        <span>
          <IconButton
            size="small"
            color="error"
            aria-label="Terminate"
            disabled={pending || stopRefusal !== null}
            onClick={() => onStop(row)}
          >
            <StopIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </Stack>
  )
}

/**
 * The header's runs menu: every live session in sections (blocked, running,
 * idle, queued), each ordered epic → stage → step. A row shows where the
 * session is as breadcrumbs, its scope's progress, and its scope's description
 * as a tooltip, with pause / resume (the icon follows the state) and
 * terminate, which asks first. A session of an epic the user may not operate
 * keeps its controls off, the reason on hover. With `epicOrder`, a second tab
 * holds the order the runner starts epics' queued steps in.
 */
export function LiveSessionsMenu({
  anchorEl,
  onClose,
  sections,
  pendingId = null,
  onControl,
  deniedFor,
  error = null,
  onDismissError,
  queue,
  epicOrder,
  queueHref,
  className,
}: LiveSessionsMenuProps) {
  const queueText = queue
    ? `ci-local queue: ${queue.running} running, ${queue.waiting} waiting`
    : 'ci-local queue'
  const [stopping, setStopping] = useState<LiveRowItem | null>(null)
  const [tab, setTab] = useState<'sessions' | 'order'>('sessions')
  const showOrder = !!epicOrder && tab === 'order'
  return (
    <>
      <Popover
        className={className}
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={onClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': 'Live sessions',
            sx: { width: 460, maxWidth: 'calc(100vw - 32px)', maxHeight: '70vh' },
          },
        }}
      >
        {!!epicOrder && (
          <Tabs
            value={tab}
            onChange={(_, v: 'sessions' | 'order') => setTab(v)}
            variant="fullWidth"
            sx={{
              minHeight: 40,
              borderBottom: 1,
              borderColor: 'divider',
              position: 'sticky',
              top: 0,
              zIndex: 2,
              bgcolor: 'background.paper',
              '& .MuiTab-root': { minHeight: 40 },
            }}
          >
            <Tab
              value="sessions"
              label="Sessions"
              id="runs-menu-tab-sessions"
              aria-controls="runs-menu-panel"
            />
            <Tab
              value="order"
              label="Epic order"
              id="runs-menu-tab-order"
              aria-controls="runs-menu-panel"
            />
          </Tabs>
        )}
        {showOrder && (
          <Box id="runs-menu-panel" role="tabpanel" aria-labelledby="runs-menu-tab-order">
            {epicOrder}
          </Box>
        )}
        {!showOrder && error && (
          <Alert
            severity="error"
            onClose={onDismissError}
            sx={{ m: 1 }}
          >{`The session was not changed: ${error}`}</Alert>
        )}
        {!showOrder && !sections && (
          <Typography sx={{ p: 2 }} color="text.secondary">
            Loading sessions…
          </Typography>
        )}
        {!showOrder && sections && !sections.length && (
          <Typography sx={{ p: 2 }} color="text.secondary">
            No live sessions
          </Typography>
        )}
        {!showOrder &&
          sections?.map((section) => (
            <Box component="section" key={section.bucket} aria-label={section.label}>
              <ListSubheader
                component="h3"
                sx={{
                  lineHeight: '32px',
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                {`${section.label} · ${section.rows.length}`}
              </ListSubheader>
              <Box component="ul" sx={{ m: 0, p: 0 }}>
                {section.rows.map((row) => (
                  <Row
                    key={row.sessionId}
                    row={row}
                    pending={pendingId === row.sessionId}
                    onClose={onClose}
                    onControl={onControl}
                    onStop={setStopping}
                    denied={deniedFor?.(row.epicKey) ?? null}
                  />
                ))}
              </Box>
            </Box>
          ))}
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderTop: 1,
            borderColor: 'divider',
            position: 'sticky',
            bottom: 0,
            bgcolor: 'background.paper',
          }}
        >
          {queueHref ? (
            <TrackerLink to={queueHref} onClick={onClose} sx={{ fontSize: 13, fontWeight: 600 }}>
              {queueText}
            </TrackerLink>
          ) : (
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{queueText}</Typography>
          )}
        </Box>
      </Popover>
      <Dialog
        open={Boolean(stopping)}
        onClose={() => setStopping(null)}
        aria-labelledby="terminate-session-title"
      >
        <DialogTitle id="terminate-session-title">Terminate this session?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {stopping ? `${crumbText(stopping.crumbs)}: ` : ''}
            the running turn ends and the session stops for good; its queued messages are dropped. A
            stopped session can be restarted later.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStopping(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              if (stopping)
                onControl({
                  sessionId: stopping.sessionId,
                  kind: 'stop',
                  reason: 'terminated from the runs menu',
                })
              setStopping(null)
            }}
          >
            Terminate
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
