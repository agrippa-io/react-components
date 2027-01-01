# newtheme

## Overview

"New from…" of the theme builder (theme-builder-1 4.1). Picks a base theme, asks for a name and an id that is not yet in the registry, and starts a new draft: either empty and extending the base, or a full copy (every value of the base, with what it extends merged in, put into the patch).

## Usage

```ts
import { startNewTheme, validateNewTheme } from './newtheme'

const errors = validateNewTheme(
  { id: 'ocean', name: 'Ocean', base: 'agrippa', kind: 'extend' },
  ids,
)
const draft = startNewTheme(
  { id: 'ocean', name: 'Ocean', base: 'agrippa', kind: 'copy' },
  { existingIds: ids, resolveMode },
)
```

`NewThemeDialog` is the form the panel opens; the store's `new` action replaces the draft and its undo history.
