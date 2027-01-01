import React from 'react'
import Box from '@mui/material/Box'
import { ThemeProvider } from '@mui/material/styles'
import { getDesignTheme, resolveThemeMode, systemPrefersDark } from '../../../../src/theme'
import type { ThemeMode } from '../../../../src/theme'
import { afterClip, clampPercent, percentAt } from './helpers'
import type { CompareMode } from './helpers'

interface Props {
  mode: Exclude<CompareMode, 'off'>
  baseId: string
  draftId: string
  themeMode: ThemeMode
  Story: React.ComponentType
}

const Pane = ({
  id,
  themeMode,
  label,
  Story,
}: {
  id: string
  themeMode: ThemeMode
  label: string
  Story: React.ComponentType
}) => (
  // The registry is read on every render so a rebuilt draft reaches the story with no remount.
  <ThemeProvider theme={getDesignTheme(id, resolveThemeMode(themeMode, systemPrefersDark()))}>
    <Box
      data-testid={`compare-${label}`}
      sx={{ bgcolor: 'background.default', color: 'text.primary', p: 2, minHeight: '100%' }}
    >
      <Box component="span" sx={{ fontFamily: 'monospace', fontSize: 12, opacity: 0.7 }}>
        {label}
      </Box>
      <Story />
    </Box>
  </ThemeProvider>
)

/** The story twice: the base theme (before) and the draft (after), side by side or behind a draggable divider. */
export const Compare = ({ mode, baseId, draftId, themeMode, Story }: Props) => {
  const [percent, setPercent] = React.useState(50)
  const box = React.useRef<HTMLDivElement>(null)
  const dragging = React.useRef(false)

  if (mode === 'side') {
    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
        <Pane id={baseId} themeMode={themeMode} label="before" Story={Story} />
        <Pane id={draftId} themeMode={themeMode} label="after" Story={Story} />
      </Box>
    )
  }

  const move = (clientX: number) => {
    const rect = (box.current as HTMLDivElement).getBoundingClientRect()
    setPercent(percentAt(clientX, rect.left, rect.width))
  }

  return (
    <Box ref={box} sx={{ position: 'relative', overflow: 'hidden' }}>
      <Pane id={baseId} themeMode={themeMode} label="before" Story={Story} />
      <Box
        data-testid="compare-after-layer"
        sx={{ position: 'absolute', inset: 0 }}
        style={{ clipPath: afterClip(percent) }}
      >
        <Pane id={draftId} themeMode={themeMode} label="after" Story={Story} />
      </Box>
      <Box
        role="slider"
        tabIndex={0}
        aria-label="Before and after divider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        data-testid="compare-divider"
        onPointerDown={(e: React.PointerEvent<HTMLElement>) => {
          e.currentTarget.setPointerCapture?.(e.pointerId)
          dragging.current = true
          move(e.clientX)
        }}
        onPointerUp={() => {
          dragging.current = false
        }}
        onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
          if (dragging.current) move(e.clientX)
        }}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === 'ArrowLeft') setPercent((p) => clampPercent(p - 5))
          else if (e.key === 'ArrowRight') setPercent((p) => clampPercent(p + 5))
        }}
        sx={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 16,
          ml: '-8px',
          cursor: 'ew-resize',
          touchAction: 'none',
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 7,
            width: 2,
            bgcolor: 'primary.main',
          },
        }}
        style={{ left: `${percent}%` }}
      />
    </Box>
  )
}
