# tokens

## Overview

The Tokens tab of the Theme panel (theme-builder-1 2.5): the values MUI has no key for, in the current mode of the draft. Groups: status tones (`main`, `contrastText`, `background`, `border` each), chart colours, surfaces, lines, font stacks, sizes, layout, and any other group of the base theme as named colours (the dev-portal's `environment`, `health`, `deployment`, `diagram`, ...).

## Usage

- `tokenGroups(draft, mode)` lists the editable groups: every value of the base theme's tokens plus any value the patch adds, each with its draft path (`['tokens', 'status', 'success', 'main']`), label, kind (`colour`, `number`, `font`, `text`) and base value.
- Each leaf gets a field of the field kit (colour with swatches of the theme's chart colours, number with unit, font stack with the self-hosted families as suggestions), so it has the changed marker, reset and light / dark link.
- Chart colours are one ordered list: every change writes the whole list at `tokens.chart`; the tab adds and removes series.
- A status tone or a new named group that the base theme lacks is added in the Raw JSON tab (a tone needs `main`).
