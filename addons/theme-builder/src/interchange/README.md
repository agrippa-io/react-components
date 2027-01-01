# interchange

## Overview

The theme definition as W3C design tokens and as Figma variables, and both read back onto a draft (theme-builder-1 fu-8).

## Usage

- `exportDtcg(draft)`: DTCG JSON with a set per mode (`light`, `dark`).
- `exportFigma(draft)` / `toFigma(draft)`: one collection, modes `light` and `dark`, colours as 0..1 `{r,g,b,a}`. Import the file with a Figma variables plugin or the REST/plugin API.
- `importTokens(text, draft)` detects the format; `importDtcg` and `importFigma` read one. The result is `{ ok, draft, applied }` or the list of problems.
- Exchanged: `mui.palette`, `mui.typography`, `mui.shape`, `mui.spacing` and `tokens`. Component overrides are not.
