# drafts

## Overview

Drafts kept in the browser (theme-builder-1 step 4.2). Every draft the builder edits is saved to `localStorage` under `agrippa.theme-builder.drafts`, with its name (in the draft) and the time of its last change. The builder opens on the latest saved draft. The Theme panel's **Drafts** button lists them with Open, Duplicate, Rename and Delete.

## Usage

```ts
import { createDrafts } from './drafts'

const drafts = createDrafts(window.localStorage) // or any { getItem, setItem }
drafts.save(draft) // new or existing, stamped with Date.now()
drafts.list() // latest change first
drafts.duplicate('my-theme') // id 'my-theme-copy', name 'My theme copy'
drafts.rename('my-theme', 'Better name') // name only; the id stays
drafts.remove('my-theme')
```

- `createStore(base, owner, drafts)` saves the draft after each change and restores the latest one at start. A draft opened from the list (`load` action) is not re-saved until it is edited.
- Corrupt or malformed storage reads as no drafts; a refused write (storage full or blocked) is ignored, and the draft stays in memory.
- `DraftsList` is the view; the panel passes it the records and the handlers.
