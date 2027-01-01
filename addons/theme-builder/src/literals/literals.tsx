import React from 'react'
import map from '../../token-usage.json'
import type { EditorProps, EditorTab } from '../Panel'
import { componentName } from '../usage'
import type { LiteralCount, TokenUsage } from '../usage'

export interface LiteralRow extends LiteralCount {
  file: string
  total: number
}

/** The files that hold literals, worst first, and the totals of each kind. */
export const literalRows = (
  literals: TokenUsage['literals'],
): { rows: LiteralRow[]; totals: LiteralCount & { total: number } } => {
  const rows = Object.entries(literals)
    .map(([file, l]) => ({ file, ...l, total: l.colors + l.fontSizes + l.radii }))
    .sort((a, b) => b.total - a.total || a.file.localeCompare(b.file))
  const totals = { colors: 0, fontSizes: 0, radii: 0, total: 0 }
  for (const r of rows) {
    totals.colors += r.colors
    totals.fontSizes += r.fontSizes
    totals.radii += r.radii
    totals.total += r.total
  }
  return { rows, totals }
}

/** Components holding a literal value that no theme token controls: a theme edit does not reach them. */
export const LiteralsView = ({ data = map as TokenUsage }: { data?: TokenUsage }) => {
  const { rows, totals } = literalRows(data.literals)
  return (
    <div data-testid="literals">
      <p>
        <strong>
          {totals.total} literals in {rows.length} files
        </strong>{' '}
        ({totals.colors} colours, {totals.fontSizes} font sizes, {totals.radii} radii) that no token
        controls. Full list: docs/design-system/literals.md
      </p>
      {rows.length > 0 && (
        <table>
          <thead>
            <tr>
              <th align="left">Component</th>
              <th>Colours</th>
              <th>Font sizes</th>
              <th>Radii</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.file} title={r.file}>
                <td>{componentName(r.file)}</td>
                <td align="center">{r.colors}</td>
                <td align="center">{r.fontSizes}</td>
                <td align="center">{r.radii}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export const literalsTab: EditorTab = {
  id: 'literals',
  title: 'Literals',
  render: (_props: EditorProps) => <LiteralsView />,
}
