import React, { useLayoutEffect, useRef, useState } from 'react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Menu,
  MenuItem,
  Paper,
  Popper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useTheme,
} from '@mui/material'

import { Eyebrow } from '../../../components/atoms/Eyebrow'
import { limitColor, mutedColor } from '../../molecules/shared'
import type { ContributionGraphProps } from '../../types'
import {
  buildGrid,
  cellTitle,
  contributions,
  KIND_LABEL,
  KINDS,
  kindRows,
  localDay,
  longDate,
  RANGE_LABEL,
  RANGES,
  ROLLING_LABEL,
  yearChoices,
  type Cell,
  type RangeKind,
} from './grid'

const GAP = 3
/** Short periods get bigger squares so a week or a month still reads as a graph. */
const CELL: Record<RangeKind, number> = { ytd: 11, year: 11, month: 20, week: 28 }
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']
const LEFT = 30
const TOP = 16
const OPACITY = [0, 0.3, 0.55, 0.8, 1]
const count = (n: number) => n.toLocaleString('en-US')

/** A chevron for the accordion and the Year menu (the app ships no icon package). */
const Chevron = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path
      d="M3.5 6l4.5 4.5L12.5 6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** What the popout shows for the square under the pointer. */
function DayDetail({ cell }: { cell: Cell }) {
  const rows = kindRows(cell.kinds)
  const none = cell.future
    ? 'Upcoming'
    : cell.limited
      ? `No work: AI credit limit reached${cell.limited.note ? ` (${cell.limited.note})` : ''}`
      : 'No contributions'
  return (
    <Paper elevation={6} sx={{ px: 1.5, py: 1, minWidth: 200, maxWidth: 320 }}>
      <Typography variant="caption" color="text.secondary" component="div">
        {longDate(cell.date)}
      </Typography>
      <Typography variant="subtitle2" component="div" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {cell.count ? contributions(cell.count) : none}
      </Typography>
      {rows.length > 0 && (
        <Box
          component="dl"
          sx={{
            m: 0,
            mt: 0.5,
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            columnGap: 2,
            rowGap: 0.25,
          }}
        >
          {rows.map((r) => (
            <Box key={r.kind} sx={{ display: 'contents' }}>
              <Typography variant="caption" component="dt">
                {r.label}
              </Typography>
              <Typography
                variant="caption"
                component="dd"
                sx={{
                  m: 0,
                  textAlign: 'right',
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 600,
                }}
              >
                {count(r.count)}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Paper>
  )
}

/**
 * GitHub-style contribution graph: one square per day of the selected
 * period, weeks as columns, darker for more work delivered (commits and
 * merges on linked PRs, epics, slices and steps added, revised or completed,
 * deployments, npm releases). Hovering a square shows that day's counts by
 * kind; the breakdown below the graph shows the period's. A day with no work
 * that was lost to the AI credit limit is red.
 */
export function ContributionGraph({
  range,
  days,
  limitDays = [],
  years = [],
  today,
  onRangeChange,
  loading = false,
  className,
}: ContributionGraphProps) {
  const t = useTheme()
  const grid = buildGrid(range, days, localDay(today), limitDays)
  const cell = CELL[range.kind]
  const step = cell + GAP
  const width = LEFT + grid.weeks.length * step
  const height = TOP + 7 * step
  const scroller = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<{ cell: Cell; anchor: SVGRectElement } | null>(null)
  const [yearMenu, setYearMenu] = useState<HTMLElement | null>(null)
  const yearPicked =
    range.kind === 'year' ? (range.year === undefined ? ROLLING_LABEL : String(range.year)) : null
  const pickYear = (year?: number) => {
    setYearMenu(null)
    onRangeChange('year', year)
  }
  // Like GitHub: on a narrow screen, show the most recent weeks first.
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [range.kind, range.from])

  // "12 contributions in 2026 so far" / "in November 2026" / "in the week of Nov 15, 2026"
  const heading = `${contributions(grid.total)} in ${range.kind === 'week' ? range.label.replace('Week', 'the week') : range.label}`
  const summary = [
    `${heading}.`,
    grid.busiest
      ? `Busiest day: ${longDate(grid.busiest.date)} with ${contributions(grid.busiest.count)}.`
      : 'No contributions yet.',
    `${grid.activeDays} active ${grid.activeDays === 1 ? 'day' : 'days'}.`,
    ...(grid.limitedDays
      ? [
          `${grid.limitedDays} ${grid.limitedDays === 1 ? 'day' : 'days'} lost to the AI credit limit.`,
        ]
      : []),
  ].join(' ')

  return (
    <Paper
      component="section"
      aria-labelledby="contributions-heading"
      data-ui="contribution-graph"
      className={className}
      sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        gap={2}
        flexWrap="wrap"
      >
        <Stack gap={0.5}>
          <Eyebrow>Contributions</Eyebrow>
          <Typography
            id="contributions-heading"
            variant="h3"
            component="h2"
            sx={{ fontVariantNumeric: 'tabular-nums', opacity: loading ? 0.6 : 1 }}
          >
            {heading}
          </Typography>
        </Stack>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={range.kind}
          aria-label="Period"
          onChange={(_e, v: RangeKind | null) => {
            if (v) onRangeChange(v)
          }}
        >
          {RANGES.map((k) =>
            k === 'year' ? (
              // Opens the menu instead of switching: preventDefault keeps the group's onChange out of it.
              <ToggleButton
                key={k}
                value={k}
                id="contributions-year-button"
                aria-label={yearPicked ? `${RANGE_LABEL.year}: ${yearPicked}` : RANGE_LABEL.year}
                aria-haspopup="menu"
                aria-controls={yearMenu ? 'contributions-year-menu' : undefined}
                aria-expanded={yearMenu ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  setYearMenu(e.currentTarget)
                }}
                sx={{ gap: 0.25 }}
              >
                {yearPicked ?? RANGE_LABEL.year}
                <Chevron size={14} />
              </ToggleButton>
            ) : (
              <ToggleButton key={k} value={k}>
                {RANGE_LABEL[k]}
              </ToggleButton>
            ),
          )}
        </ToggleButtonGroup>
        {yearMenu && (
          <Menu
            id="contributions-year-menu"
            anchorEl={yearMenu}
            open={yearMenu !== null}
            onClose={() => setYearMenu(null)}
            MenuListProps={{ 'aria-labelledby': 'contributions-year-button', dense: true }}
          >
            <MenuItem selected={yearPicked === ROLLING_LABEL} onClick={() => pickYear()}>
              {ROLLING_LABEL}
            </MenuItem>
            {yearChoices(
              years,
              localDay(today),
              range.kind === 'year' ? range.year : undefined,
            ).map((y) => (
              <MenuItem
                key={y}
                selected={range.kind === 'year' && range.year === y}
                onClick={() => pickYear(y)}
              >
                {y}
              </MenuItem>
            ))}
          </Menu>
        )}
      </Stack>
      <Box ref={scroller} sx={{ overflowX: 'auto', pb: 0.5 }} onMouseLeave={() => setHover(null)}>
        <svg
          role="img"
          aria-label={summary}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ display: 'block', margin: '0 auto', opacity: loading ? 0.6 : 1 }}
        >
          {grid.months.map((m) => (
            <text
              key={`${m.column}-${m.label}`}
              x={LEFT + m.column * step}
              y={10}
              fontSize={10}
              fill={mutedColor(t)}
              fontFamily={t.typography.fontFamily}
            >
              {m.label}
            </text>
          ))}
          {DAY_LABELS.map(
            (d, i) =>
              d && (
                <text
                  key={d}
                  x={0}
                  y={TOP + i * step + cell * 0.8}
                  fontSize={Math.min(10, cell)}
                  fill={mutedColor(t)}
                  fontFamily={t.typography.fontFamily}
                >
                  {d}
                </text>
              ),
          )}
          {grid.weeks.map((week, col) =>
            week.map(
              (c, row) =>
                c && (
                  <rect
                    key={c.date}
                    data-date={c.date}
                    data-level={c.level}
                    data-limited={c.limited ? 'true' : undefined}
                    aria-label={cellTitle(c)}
                    x={LEFT + col * step}
                    y={TOP + row * step}
                    width={cell}
                    height={cell}
                    rx={2}
                    fill={
                      c.limited
                        ? limitColor(t)
                        : c.level
                          ? t.tokens.status?.done?.main
                          : t.tokens.status?.plan?.background
                    }
                    fillOpacity={c.level ? OPACITY[c.level] : c.future ? 0.4 : 1}
                    stroke={hover?.cell.date === c.date ? t.palette.text.primary : 'none'}
                    strokeWidth={1}
                    onMouseEnter={(e) => setHover({ cell: c, anchor: e.currentTarget })}
                  />
                ),
            ),
          )}
        </svg>
      </Box>
      <Popper
        open={hover !== null}
        anchorEl={hover?.anchor}
        placement="top"
        modifiers={[{ name: 'offset', options: { offset: [0, 6] } }]}
        sx={{ zIndex: 'tooltip', pointerEvents: 'none' }}
      >
        {hover && <DayDetail cell={hover.cell} />}
      </Popper>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        flexWrap="wrap"
      >
        <Typography variant="caption" color="text.secondary">
          Work delivered: commits and merges on linked PRs, epics, slices and steps added, revised
          or completed, deployments and npm releases.
        </Typography>
        <Stack direction="row" alignItems="center" gap={0.5} aria-hidden="true">
          <Typography variant="caption" color="text.secondary">
            Less
          </Typography>
          {OPACITY.map((o, level) => (
            <Box
              key={level}
              sx={{
                width: 11,
                height: 11,
                borderRadius: '2px',
                bgcolor: level ? t.tokens.status?.done?.main : t.tokens.status?.plan?.background,
                opacity: level ? o : 1,
              }}
            />
          ))}
          <Typography variant="caption" color="text.secondary">
            More
          </Typography>
          <Box
            sx={{ width: 11, height: 11, borderRadius: '2px', bgcolor: limitColor(t), ml: 1.5 }}
          />
          <Typography variant="caption" color="text.secondary">
            Credit limit
          </Typography>
        </Stack>
      </Stack>
      <Accordion
        disableGutters
        elevation={0}
        variant="outlined"
        TransitionProps={{ unmountOnExit: true }}
        sx={{ '&::before': { display: 'none' } }}
      >
        <AccordionSummary
          expandIcon={<Chevron />}
          aria-controls="contributions-breakdown"
          id="contributions-breakdown-header"
        >
          <Typography variant="subtitle2" component="h3">
            Breakdown by kind of work
          </Typography>
        </AccordionSummary>
        <AccordionDetails id="contributions-breakdown">
          <Box
            component="dl"
            sx={{
              m: 0,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
              columnGap: 4,
              rowGap: 0.75,
              opacity: loading ? 0.6 : 1,
            }}
          >
            {KINDS.map((k) => (
              <Stack
                key={k}
                direction="row"
                justifyContent="space-between"
                alignItems="baseline"
                gap={2}
                data-kind={k}
                sx={{ borderBottom: 1, borderColor: 'divider', pb: 0.5 }}
              >
                <Typography
                  variant="body2"
                  component="dt"
                  color={grid.byKind[k] ? 'text.primary' : 'text.secondary'}
                >
                  {KIND_LABEL[k]}
                </Typography>
                <Typography
                  variant="body2"
                  component="dd"
                  sx={{ m: 0, fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}
                  color={grid.byKind[k] ? 'text.primary' : 'text.secondary'}
                >
                  {count(grid.byKind[k])}
                </Typography>
              </Stack>
            ))}
          </Box>
        </AccordionDetails>
      </Accordion>
    </Paper>
  )
}
