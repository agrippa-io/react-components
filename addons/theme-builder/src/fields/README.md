# fields

## Overview

The field kit the editors of the theme builder share (theme-builder-1 step 2.1): a colour field (picker, hex and rgb text, swatches of the theme), a number with unit, a font stack, a select, a "changed" marker with reset, and the light / dark link switch (D7).

## Usage

```tsx
import { ColourField } from './fields'

;<ColourField
  draft={draft}
  mode={mode}
  edit={edit}
  path={['mui', 'palette', 'primary', 'main']}
  label="Primary"
  base="#1976d2"
  swatches={['#1976d2', '#9c27b0']}
/>
```

- Every field reads `getValue(draft, mode, path)` and falls back to `base`; a field is **changed** when the patch holds a value, and **Reset** drops it so the base shows through.
- Every write is one `edit`, so it is one undo step. A linked path (the **Link** checkbox) is written to both modes; unlinking keeps both values.
- A colour typed as text is written once it parses (`#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`); until then the text stays as typed and the input is marked invalid.
