# `src/theme/epic-tracker`

The Epic Tracker's theme as a `ThemeDefinition` (design-system-1 3.4): the
tokens of the tracker's `tokens.ts` and the MUI options of its `createAppTheme`,
light and dark: IBM Plex, a 13.125 px base size, the six status tones
(`done`, `wip`, `review`, `plan`, `out`, `blocked`) and the Paper, AppBar and
TableCell overrides. It changes no pixel.

```ts
import { createDesignTheme } from 'src/theme/create'
import { epicTracker } from 'src/theme/epic-tracker'

const theme = createDesignTheme(epicTracker, 'dark')
theme.tokens.status?.done // { main, background }; theme.report is the same object
```

Token names follow the schema, not the tracker's: `fg` / `bg` of a status are
`main` / `background`, `chart` is `[estimate, actual]`, `bg` and `surface` are
`surface.page` and `surface.panel`, `line` is `line.default`, `fg` and `muted`
are `text.primary` and `text.muted`; `accent` and `limit` stay as they are.

## Tests

`epic-tracker.test.ts` holds the palette, shape, typography and component
overrides equal to `createAppTheme.snapshot.json`, the committed snapshot of the
tracker's `createAppTheme` output, and maps every token back to the snapshot's
`report`. The snapshot comes from `scripts/snapshot-epic-tracker-theme.mjs
[path to react-epic-tracker]`, which reads the tracker's files at `origin/develop`
so the library does not depend on the tracker. Run it again only when the
tracker's theme changes on purpose.
