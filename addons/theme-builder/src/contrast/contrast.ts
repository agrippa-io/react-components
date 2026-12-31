import { getContrastRatio } from '@mui/material/styles'
import type { Theme } from '@mui/material/styles'
import type { Path } from '../draft'

// Contrast of the draft (theme-builder-1 D10): the same pairs as `src/theme/contrast.test.ts`,
// each with its ratio, AA verdict and the draft paths of its two colours so the panel can jump
// to the editor of the failing value. Pure: it reads a built MUI theme.

/** WCAG AA for normal text. */
export const AA = 4.5

export interface ContrastPair {
  /** `text.primary on default`: the same names as the contrast test. */
  name: string
  fg: string
  bg: string
  /** Draft path of the foreground colour. */
  fgPath: Path
  /** Draft path of the background colour. */
  bgPath: Path
  ratio: number
  pass: boolean
}

const pair = (name: string, fg: string, bg: string, fgPath: Path, bgPath: Path): ContrastPair => {
  // A colour the library cannot parse (a var(), a gradient) is reported as ratio 0, a fail.
  let ratio = 0
  try {
    ratio = Math.round(getContrastRatio(fg, bg) * 100) / 100
  } catch {
    ratio = 0
  }
  return { name, fg, bg, fgPath, bgPath, ratio, pass: ratio >= AA }
}

const PALETTE = ['mui', 'palette'] as const
const COLOURS = ['primary', 'secondary', 'error', 'warning', 'info', 'success'] as const

/** Every text and background pair of a built theme. */
export const contrastPairs = (theme: Theme): ContrastPair[] => {
  const { background, text } = theme.palette
  const out: ContrastPair[] = []
  for (const [ground, bg] of [
    ['default', background.default],
    ['paper', background.paper],
  ] as const) {
    const bgPath = [...PALETTE, 'background', ground]
    out.push(
      pair(`text.primary on ${ground}`, text.primary, bg, [...PALETTE, 'text', 'primary'], bgPath),
    )
    out.push(
      pair(
        `text.secondary on ${ground}`,
        text.secondary,
        bg,
        [...PALETTE, 'text', 'secondary'],
        bgPath,
      ),
    )
    out.push(
      pair(
        `primary.main on ${ground}`,
        theme.palette.primary.main,
        bg,
        [...PALETTE, 'primary', 'main'],
        bgPath,
      ),
    )
  }
  for (const name of COLOURS) {
    const c = theme.palette[name]
    const fgPath = [...PALETTE, name, 'contrastText']
    out.push(
      pair(`${name}.contrastText on ${name}.main`, c.contrastText, c.main, fgPath, [
        ...PALETTE,
        name,
        'main',
      ]),
    )
    out.push(
      pair(`${name}.contrastText on ${name}.dark`, c.contrastText, c.dark, fgPath, [
        ...PALETTE,
        name,
        'dark',
      ]),
    )
  }
  for (const [name, tone] of Object.entries(theme.tokens?.status ?? {})) {
    const at = (key: string): Path => ['tokens', 'status', name, key]
    if (tone.contrastText)
      out.push(
        pair(
          `status.${name} contrastText on main`,
          tone.contrastText,
          tone.main,
          at('contrastText'),
          at('main'),
        ),
      )
    if (tone.background) {
      out.push(
        pair(
          `status.${name} main on background`,
          tone.main,
          tone.background,
          at('main'),
          at('background'),
        ),
      )
      out.push(
        pair(`status.${name} main on paper`, tone.main, background.paper, at('main'), [
          ...PALETTE,
          'background',
          'paper',
        ]),
      )
    }
  }
  return out
}

/** The failing pairs, worst first. */
export const failingPairs = (pairs: ContrastPair[]): ContrastPair[] =>
  pairs.filter((p) => !p.pass).sort((a, b) => a.ratio - b.ratio)
