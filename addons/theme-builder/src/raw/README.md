# raw

## Overview

The Raw JSON tab of the theme builder (theme-builder-1 2.7): the whole resolved definition (`resolveDraft`, base as `extends`) or the bare patch (`{ light, dark }`) as editable text.

## Usage

- `printRaw(draft, view)` prints the text; `parseRaw(text, view)` returns `{ ok, edit }` or `{ ok: false, issues }`, each issue `{ path, message }` with the dot-joined path (`light.tokens`, `id`, `(root)`).
- The text is checked with the zod schema of `ThemeDefinition` (`themeDefinitionSchema`; the patch view uses `themeModeDefinitionSchema` per mode).
- `RawJson` applies a valid edit as one undo step. An invalid one lists its problems by path and changes nothing, so the draft, and the story, keep the last good theme. A change made elsewhere (undo, another editor) replaces the text.
- A definition without `extends` keeps the draft's base; `id`, `name` and the modes come from the text.
