# apply

The preview side of the draft (theme-builder-1 step 1.5).

- `createApplier(channel, onApplied)`: on each state it builds `resolveDraft(draft)` with `createDesignTheme` in both modes. If that works it registers the definition (named `<name> (draft)`), emits `draft-error` with `error: null` and calls `onApplied` (the preview forces a re-render). If it throws, the registry keeps the last good build and `draft-error` carries the message for the panel. A draft cannot replace a built-in theme (its id must be its own) and its base must be registered.
- `createDraftDecorator(applier, getState)`: a story decorator that sits inside the selector's. With no selected draft (or none built yet) it returns the story as is, so the selector behaves exactly as before; with one it nests the draft's theme (in the toolbar's mode) over the story.

The selector's toolbar items are fixed when Storybook loads, so the drafts are listed by their own toolbar control (`DraftPicker` in `Tool.tsx`), read live from the saved drafts, and a draft is applied by the selection (`draft-selected`), from that picker or the panel.

## Speed (step 3.1)

- `createBatcher(onBatch, schedule)` (`batch.ts`): the preview feeds every state change to it. However many arrive in one animation frame, `onBatch` runs once with the last: one theme build (`apply`) and one `FORCE_RE_RENDER`. `schedule` defaults to `requestAnimationFrame` (a 16 ms timer without it).
- The decorator reads the rebuilt theme from the registry on every render and passes it to MUI's `ThemeProvider`, so a redraw re-renders the story in place: no remount, and the story keeps its state and scroll. (`DesignThemeProvider` memoises on the id and would keep the old build.)
- `redraw.test.tsx` measures a palette change on a sheet of the common atoms (a stand-in for `Themes/Sheet/Atoms`, step 3.2): about 25 ms in jsdom (best of five) against the 100 ms budget, and it asserts the DOM node survives.
