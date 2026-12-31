# apply

The preview side of the draft (theme-builder-1 step 1.5).

- `createApplier(channel, onApplied)`: on each state it builds `resolveDraft(draft)` with `createDesignTheme` in both modes. If that works it registers the definition (named `<name> (draft)`), emits `draft-error` with `error: null` and calls `onApplied` (the preview forces a re-render). If it throws, the registry keeps the last good build and `draft-error` carries the message for the panel. A draft cannot replace a built-in theme (its id must be its own) and its base must be registered.
- `createDraftDecorator(applier, getState)`: a story decorator that sits inside the selector's. With no selected draft (or none built yet) it returns the story as is, so the selector behaves exactly as before; with one it nests the draft's theme (in the toolbar's mode) over the story.

The selector's toolbar items are fixed when Storybook loads, so a draft is applied by the panel's selection (`draft-selected`); listing it live in the toolbar is a follow-up.
