# share

## Overview

Share link (theme-builder-1 step 4.4). The panel's **Share** button puts the current draft in the page address as `#theme-draft=<base64url of deflate-raw JSON>`, copies it and shows it. Opening that address loads the draft as a draft in the reader's browser (saved to their drafts list, then the hash is removed). A hash is never sent to a server, so it works on the deployed, static Storybook.

## Usage

```ts
import { shareUrl, draftFromHash } from './share'

const url = await shareUrl(draft, window.location)
const loaded = await draftFromHash(window.location.hash, new Set(takenIds))
```

- Compression is the browser's `CompressionStream('deflate-raw')`; pass a `codec` to use another (tests use `node:zlib`).
- A shared draft never overwrites one of the reader's own: a taken id becomes `<id>-copy`, `<id>-copy-2`, ...
- A corrupt, truncated or wrongly shaped payload is ignored (`undefined`); the builder opens as usual.
- Very large drafts make long URLs; browsers accept tens of thousands of characters, but chat apps may truncate them.
