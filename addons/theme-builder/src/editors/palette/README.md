# editors/palette

## Overview

The Palette tab of the theme builder (theme-builder-1 step 2.2): `main` for primary, secondary, error, warning, info and success, with `light`, `dark` and `contrastText` shown as **derived** until overridden (D6, MUI's own rules via `createDesignTheme`); then `background`, `text`, `divider` and `action`. A WCAG contrast ratio sits beside each text pair.

## Usage

```tsx
import { PaletteEditor } from './editors/palette'

;<PaletteEditor draft={draft} mode={mode} edit={edit} />
```

- Values shown are what the draft builds in the current mode, so changing `main` re-derives the untouched `light`, `dark` and `contrastText`. An overridden one loses its "derived" label; **Reset** returns it to derived.
- Contrast pairs: each intent's `contrastText` on `main`, and `text.primary`, `text.secondary` and `text.disabled` on `background.default` and `background.paper`. Translucent text is laid over its ground first. Below 4.5:1 reads "fails AA".
- When the draft does not build, the base theme's palette is shown so the editor stays usable.
