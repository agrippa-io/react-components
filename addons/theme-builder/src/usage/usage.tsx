import React from 'react'
import map from '../../token-usage.json'
import type { Path } from '../draft'

/** The shape of `token-usage.json`, written by `yarn token-usage`. */
export interface TokenUsage {
  /** Theme key (`palette.primary.main`) to the library files that read it. */
  usage: Record<string, string[]>
  /** Files that read the theme by a computed path: they may use any key. */
  dynamic: string[]
  /** Literal colours, font sizes and radii per file (step 3.6). */
  literals: Record<string, LiteralCount>
}

/** How many literals of each kind a file holds. */
export interface LiteralCount {
  colors: number
  fontSizes: number
  radii: number
}

/** The theme key of a draft path: `['mui', 'palette', 'primary', 'main']` is `palette.primary.main`. */
export const themeKey = (path: Path): string => (path[0] === 'mui' ? path.slice(1) : path).join('.')

const covers = (read: string, key: string) =>
  read === key || key.startsWith(`${read}.`) || read.startsWith(`${key}.`)

/** The files that read a key, a parent of it (`tokens.status` covers `tokens.status.ok`) or a child of it. */
export const usedBy = (data: TokenUsage, path: Path): string[] => {
  const key = themeKey(path)
  const files = new Set<string>()
  for (const [read, list] of Object.entries(data.usage)) {
    if (covers(read, key)) list.forEach((f) => files.add(f))
  }
  return [...files].sort()
}

/** `src/components/atoms/TonePill/TonePill.tsx` as `TonePill`. */
export const componentName = (file: string): string =>
  file.replace(/^.*\//, '').replace(/\.(ts|tsx)$/, '')

/** "Used by (n)" for the selected value, expanding to the components that read it. */
export const UsedBy = ({ path, data = map as TokenUsage }: { path: Path; data?: TokenUsage }) => {
  const files = usedBy(data, path)
  const key = themeKey(path)
  return (
    <details data-testid={`used-by-${key}`}>
      <summary>Used by ({files.length})</summary>
      {files.length === 0 ? (
        <span>No component reads {key} directly.</span>
      ) : (
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          {files.map((f) => (
            <li key={f} title={f}>
              {componentName(f)}
            </li>
          ))}
        </ul>
      )}
      {data.dynamic.length > 0 && (
        <small>
          {data.dynamic.length} files read the theme by a computed path and are not listed.
        </small>
      )}
    </details>
  )
}
