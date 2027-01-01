# draft

## Overview

The draft model of the theme builder (theme-builder-1 D3): `{ id, name, base, patch: { light, dark }, linked }`. A draft is a base theme id plus a sparse patch per mode, in the shape of a mode of a `ThemeDefinition`. It is plain JSON and imports neither Storybook nor React.

## Usage

```ts
import {
  createDraft,
  setValue,
  resolveDraft,
  diffFromBase,
  createHistory,
  commit,
  undo,
} from './draft'

let draft = createDraft({ id: 'my-theme', name: 'My theme', base: 'agrippa' })
draft = setValue(draft, 'light', ['mui', 'palette', 'primary', 'main'], '#ff0000')
resolveDraft(draft) // ThemeDefinition with extends: 'agrippa'
diffFromBase(draft) // [{ mode: 'light', path: [...], value: '#ff0000' }]
```

- `setValue`, `resetValue`: write or drop one value; a path in `linked` (or under one) is written to both modes.
- `setLinked`: link a path (copying the value to the other mode) or unlink it.
- `History` (`createHistory`, `commit`, `undo`, `redo`): each `commit` is one undo step; an edit that changes nothing adds none.
