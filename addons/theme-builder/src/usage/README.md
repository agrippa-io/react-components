# usage

## Overview

The token usage map (epic `theme-builder-1` D11, step 3.5). `scripts/token-usage.mjs` scans `src/` and writes `addons/theme-builder/token-usage.json`: for each theme key (`palette.primary.main`, `tokens.status`) the files that read it, plus the files that read the theme by a computed path. `UsedBy` shows the components that read the selected value under its field.

## Usage

```bash
yarn token-usage   # rewrite token-usage.json; commit it
```

A test fails when the committed file is stale. The scan is static and approximate: direct reads (`theme.palette.x.y`, `theme.tokens.x`) and sx string paths (`color: 'primary.main'`, `bgcolor="background.paper"`). Destructured reads (`const { palette } = theme`) and computed paths are not followed; a file with a computed path is listed under `dynamic`. A read of `tokens.status` covers `tokens.status.ok`, and the reverse.
