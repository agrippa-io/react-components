import React, { useMemo } from 'react'
import type { EditorProps, EditorTab } from '../Panel'
import { ColourField, FontStackField, NumberField } from '../fields'
import { getValue, resetValue, setValue } from '../draft'
import { designFonts } from '../../../../src/theme'
import { chartColours, tokenGroups } from './tokens'
import type { TokenLeaf } from './tokens'

const FONT_SUGGESTIONS = designFonts.map((f) => `"${f}", sans-serif`)

const Leaf = ({
  leaf,
  props,
  swatches,
}: {
  leaf: TokenLeaf
  props: EditorProps
  swatches: string[]
}) => {
  const common = { ...props, path: leaf.path, label: leaf.label, base: leaf.base }
  switch (leaf.kind) {
    case 'colour':
      return <ColourField {...common} swatches={swatches} />
    case 'number':
      return <NumberField {...common} units={['px', 'rem', 'em', '%', '']} />
    default:
      return (
        <FontStackField {...common} suggestions={leaf.kind === 'font' ? FONT_SUGGESTIONS : []} />
      )
  }
}

const CHART_PATH = ['tokens', 'chart'] as const

/** The chart colours as one ordered list: a change writes the whole list. */
const Chart = (props: EditorProps) => {
  const { draft, mode, edit } = props
  const colours = chartColours(draft, mode)
  const changed = getValue(draft, mode, CHART_PATH) !== undefined
  const write = (next: string[]) => edit((d) => setValue(d, mode, CHART_PATH, next))
  return (
    <div data-testid="tokens-chart">
      {colours.map((c, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, padding: '4px 0' }}>
          <span style={{ minWidth: 140 }}>Series {i + 1}</span>
          <input
            type="color"
            aria-label={`Series ${i + 1} picker`}
            value={/^#[0-9a-f]{6}$/i.test(c) ? c : '#000000'}
            onChange={(e) => write(colours.map((x, j) => (j === i ? e.target.value : x)))}
          />
          <input
            type="text"
            aria-label={`Series ${i + 1} value`}
            value={c}
            onChange={(e) =>
              e.target.value.trim() &&
              write(colours.map((x, j) => (j === i ? e.target.value.trim() : x)))
            }
          />
          <button
            type="button"
            aria-label={`Remove series ${i + 1}`}
            disabled={colours.length <= 1}
            onClick={() => write(colours.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => write([...colours, colours[colours.length - 1] ?? '#888888'])}
      >
        Add colour
      </button>
      {changed && (
        <button
          type="button"
          aria-label="Reset chart colours"
          onClick={() => edit((d) => resetValue(d, mode, CHART_PATH))}
        >
          Reset
        </button>
      )}
      <div aria-hidden style={{ display: 'flex', marginTop: 4 }}>
        {colours.map((c, i) => (
          <span key={i} style={{ width: 28, height: 12, background: c }} />
        ))}
      </div>
    </div>
  )
}

/** The Tokens tab: status tones, chart colours, surfaces, lines, font stacks, sizes, layout and named colours. */
export const TokensView = (props: EditorProps) => {
  const groups = useMemo(() => tokenGroups(props.draft, props.mode), [props.draft, props.mode])
  const swatches = useMemo(
    () => Array.from(new Set(chartColours(props.draft, props.mode))),
    [props.draft, props.mode],
  )
  const nonEmpty = groups.filter((g) => g.leaves.length > 0)
  const section = (g: (typeof nonEmpty)[number]) => (
    <section key={g.id} aria-label={g.title}>
      <h3>{g.title}</h3>
      {g.leaves.map((leaf) => (
        <Leaf key={leaf.path.join('.')} leaf={leaf} props={props} swatches={swatches} />
      ))}
    </section>
  )
  // Status tones first, then the chart list, then everything else.
  return (
    <div data-testid="theme-builder-tokens">
      {nonEmpty.filter((g) => g.id === 'status').map(section)}
      <section aria-label="Chart colours">
        <h3>Chart colours</h3>
        <Chart {...props} />
      </section>
      {nonEmpty.filter((g) => g.id !== 'status').map(section)}
    </div>
  )
}

export const tokensTab: EditorTab = {
  id: 'tokens',
  title: 'Tokens',
  render: (props) => <TokensView {...props} />,
}
