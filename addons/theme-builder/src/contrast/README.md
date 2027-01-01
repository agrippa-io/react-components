# contrast

## Overview

The Contrast tab of the Theme panel (theme-builder-1 D10). It builds the draft in the current mode and lists every text and background pair of `src/theme/contrast.test.ts` (palette text on backgrounds, contrast text on each colour, status tone pairs) with its ratio and WCAG AA verdict (4.5:1). Failing pairs come first, each with buttons that jump to the editor of the text or the background value. It warns only; the contrast test in CI is the gate.

## Usage

- `contrastPairs(theme)` returns the pairs with `ratio`, `pass`, and the draft paths `fgPath` and `bgPath`.
- `failingPairs(pairs)` returns the failing ones, worst first.
- `contrastTab` is an `EditorTab`; the panel passes `go(tabId, path)`, which opens a tab and sets `focus` to the path for its editor to scroll to. The palette editor passes it to its fields (`FieldProps.focus`): the matching field scrolls into view and takes focus.
