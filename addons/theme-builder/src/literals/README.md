# literals

## Overview

The Literals tab (epic `theme-builder-1` D11, step 3.6): the components that hold a literal colour, font size or radius, which no theme token controls. Counted by `scripts/token-usage.mjs` (the same scan as the usage map) into `token-usage.json`, and written as `docs/design-system/literals.md`.

## Usage

`yarn token-usage` rewrites both files; a test fails when either is stale. The count in the doc is the work list for the tokenising steps of the adoption epics. Theme definitions under `src/theme`, tests and stories are not scanned; `borderRadius: 0` is not a literal.
