# `src/theme`

The shared Agrippa MUI themes: a light and a dark sky palette anchored on the
LoCloud icon. Text, primary and every status colour meet WCAG AA on both
surfaces in both modes (`theme.test.ts` checks it). Promoted from the identical
copies in react-dev-portal and react-docs (followups-3 `docs-platform-0-21`).

Import it from the package root or, to skip the component bundle (an app shell,
a Module Federation remote), from the subpath, which imports MUI only:

```ts
import { CssBaseline, ThemeProvider } from '@mui/material'
import { getTheme } from '@agrippa-io/react-components/theme'

<ThemeProvider theme={getTheme('system')}>
  <CssBaseline />
  <App />
</ThemeProvider>
```

| Export | What |
|---|---|
| `lightTheme`, `darkTheme` | The two built themes |
| `theme` | `lightTheme`, for callers that want one default |
| `sharedThemeOptions`, `lightThemeOptions`, `darkThemeOptions` | The `ThemeOptions` behind them, to `createTheme({ ...darkThemeOptions, … })` a variant |
| `ThemeMode`, `ResolvedThemeMode` | `'light' \| 'dark' \| 'system'` and `'light' \| 'dark'` |
| `systemPrefersDark()` | The OS preference; dark unless `prefers-color-scheme: light` matches (so server renders get dark) |
| `resolveThemeMode(mode, prefersDark?)` | `'system'` → the preference (default: the OS); others pass through |
| `getTheme(mode, prefersDark?)` | The theme for a mode |

The themes are built from the `agrippa` definition (`agrippaDefinition`, `src/theme/agrippa`) with `createDesignTheme`; `agrippa.test.ts` checks they deep-equal the pre-definition themes. The link colour is the mode's primary colour, written as data (a definition holds no functions).

`CssBaseline` gives raw `<a>` elements (router links) the primary colour, so
they stay readable on the dark ground; render `CssBaseline` to get it.

## Tests

`theme.test.ts`: mode resolution with and without `matchMedia`/`window`, theme
lookup, extending the options, the link override, and AA contrast.

## Definitions

A theme as JSON, `ThemeDefinition` (design-system-1 D6): see [`definition/`](definition/README.md).

## Building a theme from a definition

`createDesignTheme(definition, 'light' | 'dark', { resolve? })` (design-system-1
3.2) builds the MUI theme of a definition: it merges what `extends` names under
the definition (objects merge key by key, arrays are replaced; `resolve(id)`
finds the parent, and an unknown parent or a cycle throws), sets
`palette.mode`, and exposes the resolved tokens as `theme.tokens`. `theme.report`
is the same object (D7: the Epic Tracker's name for it, kept so its files need no
change). Module augmentation types both on `Theme`. `resolveDesignMode` returns
the merged mode without building a theme. See [`create/`](create/create.test.ts)
for the cases.
