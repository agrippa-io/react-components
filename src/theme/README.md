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

`CssBaseline` gives raw `<a>` elements (router links) the primary colour, so
they stay readable on the dark ground; render `CssBaseline` to get it.

## Tests

`theme.test.ts`: mode resolution with and without `matchMedia`/`window`, theme
lookup, extending the options, the link override, and AA contrast.

## Definitions

A theme as JSON, `ThemeDefinition` (design-system-1 D6): see [`definition/`](definition/README.md).
