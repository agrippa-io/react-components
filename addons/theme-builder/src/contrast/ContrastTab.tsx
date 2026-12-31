import React, { useMemo } from 'react'
import { createDesignTheme, getThemeDefinition } from '../../../../src/theme'
import { resolveDraft } from '../draft'
import type { Path } from '../draft'
import type { EditorProps, EditorTab } from '../Panel'
import { AA, contrastPairs, failingPairs } from './contrast'
import type { ContrastPair } from './contrast'

const buildPairs = (props: EditorProps): ContrastPair[] | string => {
  try {
    const theme = createDesignTheme(resolveDraft(props.draft), props.mode, {
      resolve: getThemeDefinition,
    })
    return contrastPairs(theme)
  } catch (e) {
    return e instanceof Error ? e.message : String(e)
  }
}

const Swatch = ({ fg, bg }: { fg: string; bg: string }) => (
  <span
    aria-hidden
    style={{
      display: 'inline-block',
      padding: '0 6px',
      color: fg,
      background: bg,
      border: '1px solid #8886',
    }}
  >
    Aa
  </span>
)

/** The Contrast tab: every pair of the draft in the current mode, failing ones first. */
export const ContrastView = (props: EditorProps) => {
  const built = useMemo(() => buildPairs(props), [props.draft, props.mode])
  if (typeof built === 'string')
    return <div role="alert">The draft does not build, so contrast cannot be checked: {built}</div>
  const failing = failingPairs(built)
  const rows = [...failing, ...built.filter((p) => p.pass)]
  const jump = (path: Path) => props.go?.('palette', path)
  return (
    <div data-testid="theme-builder-contrast">
      <p data-testid="theme-builder-contrast-summary">
        {failing.length === 0
          ? `All ${built.length} pairs meet AA (${AA}:1) in ${props.mode} mode.`
          : `${failing.length} of ${built.length} pairs fail AA (${AA}:1) in ${props.mode} mode.`}
      </p>
      <table>
        <thead>
          <tr>
            <th>Pair</th>
            <th>Sample</th>
            <th>Ratio</th>
            <th>AA</th>
            <th>Edit</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.name} data-pass={p.pass}>
              <td>{p.name}</td>
              <td>
                <Swatch fg={p.fg} bg={p.bg} />
              </td>
              <td>{p.ratio.toFixed(2)}:1</td>
              <td>{p.pass ? 'pass' : 'fail'}</td>
              <td>
                {!p.pass && (
                  <>
                    <button type="button" onClick={() => jump(p.fgPath)}>
                      Edit text {p.fgPath.join('.')}
                    </button>{' '}
                    <button type="button" onClick={() => jump(p.bgPath)}>
                      Edit background {p.bgPath.join('.')}
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const contrastTab: EditorTab = {
  id: 'contrast',
  title: 'Contrast',
  render: (props) => <ContrastView {...props} />,
}
