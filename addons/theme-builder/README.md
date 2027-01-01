# theme-builder (Storybook addon)

## Overview

A Storybook addon for `react-components`: a **Theme** panel and a toolbar tool in the manager, and a decorator in the preview that redraws every story with a draft theme (epic `theme-builder-1`, decisions D1 to D4). It is a local preset loaded from `.storybook/main.js`, not an npm package (D2).

This file starts as the findings of the spike (step 1.1) on Storybook **10.3.6** (`storybook` and `@storybook/react-vite` `^10.3.6`). Everything below was read from the installed packages (`node_modules/storybook/dist`, `@storybook/addon-vitest`, `@storybook/addon-links`); items marked **to confirm** need a running Storybook and are checked in step 1.2.

## Usage

### Layout of a local addon

A preset directory is listed in `main.js` `addons` by path. Storybook reads these files from the addon root:

| File         | Runs in                 | Purpose                                                                           |
| ------------ | ----------------------- | --------------------------------------------------------------------------------- |
| `preset.js`  | Node (server)           | `managerEntries`, `previewAnnotations`, `experimental_serverChannel`, `viteFinal` |
| `manager.js` | Browser, manager        | `addons.register(...)` and `addons.add(...)`                                      |
| `preview.js` | Browser, preview iframe | exports `decorators`, `initialGlobals`, `globalTypes` (project annotations)       |

The published addons (`addon-links`) use `package.json` `exports` `./manager` and `./preview` plus a root `preset.js`. For a local addon a plain path works: `addons: ['../addons/theme-builder']` resolves `preset.js` there. The preset must be plain ESM or CJS JavaScript (Storybook loads it without a TypeScript step), so the manager and preview entries are **built or written as JS**; how the TS sources reach them (a small esbuild step, or entries that Vite compiles through `previewAnnotations` and `managerEntries`) is the one open choice for 1.2. **Recommended:** `preset.js` returns `managerEntries: [require.resolve('./manager')]` and `previewAnnotations: [require.resolve('./preview')]` pointing at `.ts` files, since Vite compiles the preview entry and the manager bundler (esbuild) compiles manager entries. **To confirm** in 1.2.

### Registering the panel and the tool (manager)

`storybook/manager-api` exports `addons` and `types` (`Addon_TypesEnum`: `PANEL = 'panel'`, `TOOL = 'tool'` (toolbar, left), `TOOLEXTRA = 'toolextra'` (toolbar, right), `TAB`, `PREVIEW`).

```js
import React from 'react'
import { addons, types } from 'storybook/manager-api'

addons.register('agrippa/theme-builder', (api) => {
  addons.add('agrippa/theme-builder/panel', {
    type: types.PANEL,
    title: 'Theme',
    render: ({ active }) => (active ? <Panel api={api} /> : null),
  })
  addons.add('agrippa/theme-builder/tool', {
    type: types.TOOL,
    title: 'Theme',
    match: ({ viewMode }) => viewMode === 'story',
    render: () => <ThemeTool />,
  })
})
```

- A panel renders only while its tab is active (`active`); keep the draft **outside** the component so it survives tab changes (see the channel section).
- To make the tool open the panel: `api.togglePanel(true)` and `api.setSelectedPanel('agrippa/theme-builder/panel')`.
- `addon-vitest` also registers an ID per entry (`ADDON_ID`, `PANEL_ID` in its `constants`): follow that shape, one `ADDON_ID` and ids derived from it.
- The manager is drawn with `storybook/internal/components` and `storybook/theming` (`styled`, `useTheme`) so it follows the Storybook theme. This repo's `.storybook/manager.js` already calls `addons.setConfig({ theme })` and listens on the channel the same way.
- Hooks for the manager: `useChannel(listeners)` returns an `emit`, `useGlobals()`, `useAddonState(id, initial)`, `useParameter(name, default)`, `useStorybookApi()`. `useAddonState` is shared per addon id in the manager and kept across panel tab switches.

### The channel

One `Channel` object per side, created by Storybook; both are reached the same way:

| Side    | Get it                                          | Emit                           | Listen                          |
| ------- | ----------------------------------------------- | ------------------------------ | ------------------------------- |
| Manager | `addons.getChannel()` (`storybook/manager-api`) | `channel.emit(event, payload)` | `channel.on(event, fn)` / `off` |
| Preview | `addons.getChannel()` (`storybook/preview-api`) | same                           | same                            |

- The manager and the preview iframe talk over a **PostMessage transport** (both modes, dev and static). `emit` is fire-and-forget; payloads are serialised with `telejson`, so send plain JSON (no functions, no class instances).
- Addon events are plain strings; prefix them (`agrippa/theme-builder/…`). The names are a step 1.4 decision (D4).
- **No replay.** A listener added after an event was emitted never sees it. The preview iframe is **reloaded** when the story changes between components or the page is refreshed, and its listeners start empty: so the preview must **ask** for the current draft on load (an "I am ready, send the draft" event) and the manager answers; the manager owns the draft. Storybook's own `PREVIEW_INITIALIZED` (`storybook/internal/core-events`) fires when the preview is ready and is the natural trigger on the manager side; `SET_GLOBALS` is another one the repo already uses.
- Useful core events (`storybook/internal/core-events`): `FORCE_RE_RENDER` (emit from the manager or preview to redraw the current story without remounting), `FORCE_REMOUNT`, `STORY_CHANGED`, `STORY_RENDERED`, `SET_GLOBALS`, `UPDATE_GLOBALS`, `GLOBALS_UPDATED`, `PREVIEW_INITIALIZED`.
- A second, newer way is `experimental_UniversalStore` (`storybook/manager-api` exports it; same API from `storybook/internal/…` on the preview and server). It keeps one shared state and handles the late-joiner problem (a new listener gets the current state). It is `experimental_`, so the epic's D4 plain channel with a "request state" event stays the plan; a store is the fallback if the replay on load proves fragile.

### Globals

`globals` is Storybook's built-in state shared by manager and preview, set from `initialGlobals` (project annotations, preview side) and `globalTypes` (adds a toolbar item for free). The repo already holds its theme and mode as globals (`src/storybook/themeToolbar`, design-system-1 4.4).

- From the manager: `useGlobals()` returns `[globals, updateGlobals]`; `api.updateGlobals({ key: value })` emits `UPDATE_GLOBALS`.
- From the preview: `useGlobals()` (`storybook/preview-api`) inside a decorator, or `context.globals`.
- The preview answers with `GLOBALS_UPDATED` (listen on it in the manager).
- Globals are also written to the URL (`&globals=key:value`) for **simple values only**. A draft is an object, so it is **not** a global. Use globals for the small things (which theme is selected: the draft's id, the mode) and the channel for the draft body. Globals are not persisted across reloads by Storybook itself (the repo's `loadGlobals()` in `themeToolbar` does its own persistence).

### Preview side

`previewAnnotations` entries export the same fields as `.storybook/preview.js`: `decorators`, `initialGlobals`, `globalTypes`, `parameters`, `beforeAll`. Annotations from addons are applied **before** the project's own `preview.js`, and decorators run in array order, the **last decorator is the outermost**. Consequence for step 1.5 (the draft decorator goes on top of the selector's decorator): the draft decorator must be outer to the selector's, so either it is declared in `preview.js` after the selector's, or it reads the selector's result and replaces it. **To confirm** in 1.5 with a story that logs the nesting order.

### Server channel: dev and static build

- **Dev (`storybook dev -p 4503`)**: the server creates a channel (`getServerChannel`, a WebSocket at `/storybook-server-channel`) and hands it to presets through the **`experimental_serverChannel`** preset hook, so a preset can listen on it (`addon-vitest` does this to run tests). Manager and preview join it automatically when `CONFIG_TYPE === 'DEVELOPMENT'` (a `WebsocketTransport` is added next to the PostMessage one), so one `channel.emit` in the browser also reaches the Node preset, and the other way. This is the way for the epic's **save to the repo** step (writing a theme definition file): the browser emits "save", the preset writes the file in Node. The socket carries a `wsToken` from `CHANNEL_OPTIONS`.
- **Static build (`storybook build`)**: there is no server, `CONFIG_TYPE` is `PRODUCTION`, and `experimental_serverChannel` never runs. Only the PostMessage transport exists. So everything of the builder's core (panel, draft, decorator, export to the clipboard or as a download) must work with the browser channel alone; anything that needs the server (write to the repo) must **detect the missing server and hide or disable its control**. Detection: `globalThis.CONFIG_TYPE !== 'DEVELOPMENT'` in the browser (it is a global Storybook injects into the manager and the preview).
- The panel must still appear in the static build: manager entries are bundled into `storybook-static` the same as in dev. The acceptance criterion "the static build opens with the panel" is checked by `yarn build:storybook` plus a look at `storybook-static/sb-manager`. **To confirm** in 1.2.

### Testing

Unit tests live in the repo's Vitest project (`yarn test`, 100% gate). Keep manager and preview code thin and put logic in pure modules (the draft model has no Storybook or React import, per the slice's criteria), so the hooks and `addons.register` calls are the only parts that need a mock.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    M[Manager: panel + tool<br/>owns the draft]
    P[Preview iframe: decorator<br/>createDesignTheme]
    M <-- PostMessage channel --> P
  end
  S[Preset in Node<br/>experimental_serverChannel]
  M -. WebSocket, dev only .-> S
```

## Dependencies

| Dependency                                                                                           | Kind      | Used for                           | Env var |
| ---------------------------------------------------------------------------------------------------- | --------- | ---------------------------------- | ------- |
| `storybook` (`manager-api`, `preview-api`, `internal/core-events`, `internal/components`, `theming`) | npm, peer | Registration, channel, globals, UI | none    |
| `@agrippa-io/react-components` theme (`createDesignTheme`, registry)                                 | in repo   | Building the theme from a draft    | none    |

## Skeleton (step 1.2)

What is in place, confirmed with `yarn build:storybook` (the built manager contains the panel and the tool):

- `preset.js` (plain ESM) adds `manager.tsx` to `managerEntries` and `preview.ts` to `previewAnnotations`; `.storybook/main.js` lists `'../addons/theme-builder'` in `addons`. The TypeScript entries are compiled by Storybook's own bundlers, so no extra build step is needed (the open choice from the spike is settled).
- `manager.tsx` registers one addon (`agrippa/theme-builder`) with a **Theme** panel (`src/Panel.tsx`, an empty frame drawn with `storybook/theming`) and a toolbar tool (`src/Tool.tsx`) that shows the bottom panel and selects the Theme tab. Registration is in `src/register.tsx` so it can be tested with a fake registry.
- `preview.ts` exports `draftDecorator` (not `decorators`) and the globals. `.storybook/preview.js` lists it **first** in `decorators`, ahead of `withDesignSystem`: the first decorator is the innermost, so the draft's theme sits inside the selected theme's provider and wins. Listed as an addon decorator, or after `withDesignSystem`, the story keeps its own theme and no edit shows (found by the browser test).
- `manager.tsx` reads `addons.getChannel()` when a callback runs (a getter), because the manager sets its channel after the addon bundles load; read at import it is not the real channel and the preview never gets the draft.
- The channel protocol (events, `connectOwner`, `connectFollower`) is in `src/channel/` (step 1.4).
- Tests live beside the sources (`addons/theme-builder/src/*.test.tsx`), run in the `unit` Vitest project and count in the 100 % coverage gate. Entry files (`manager.tsx`, `preview.ts`, `preset.js`) hold no logic and sit outside the gate, (`preset.js` has its own test).

## Panel shell (step 1.6)

The Theme panel (`src/Panel.tsx`) has a bar and a tab frame:

- **Bar:** base theme picker (the registered themes), light/dark mode switch (the mode the editors write to), undo, redo, reset (clears the patch, keeps the base; undoable) and a "N changed values" count (`diffFromBase`).
- **Tab frame:** one tab per editor of epic decision D5 (Palette, Typography, Shape and spacing, Tokens, Components, Raw JSON), each a placeholder now. An editor is an `EditorTab` `{ id, title, render({ draft, mode, edit }) }`; `edit` takes a function from the draft model (`setValue`, `resetValue`, ...) and records it as one undo step. Slice 02 replaces the `render` of each entry in `defaultTabs`.
- **State** lives in a store outside React (`src/store/`), created once at registration, so closing the Theme tab does not lose the draft. It publishes the draft to the preview through `connectOwner` at start and on each draft change (not on a mode change).

## Sheets (step 3.2)

Four stories draw a whole level on one canvas, so one edit in the Theme panel is seen on every element at once: `Themes/Sheet/Atoms` (every atom, the same content as `Atoms/All`), `Themes/Sheet/Molecules`, `Themes/Sheet/Organisms` and `Themes/Sheet/Page` (a `DashboardTemplate` filled with molecules and an organism). The stories live in `src/storybook/themes/` (`Sheet*.story.tsx`, content in `sheets.tsx`) and use fixed props and no hard-coded theme. The Theme panel has a **Sheets** row with a button for each; it calls the manager's `selectStory` with ids from `SHEETS` in `src/constants.ts`.

## Token usage map (step 3.5, D11)

`yarn token-usage` scans `src/` for the theme keys each file reads and writes `addons/theme-builder/token-usage.json`; each field of the panel shows "Used by (n)" for its value. See [`src/usage/README.md`](src/usage/README.md). A unit test fails when the committed file is stale.

- **Tokens tab (2.5):** `src/tokens/` edits the mode's `tokens`: status tones, chart colours, surfaces, lines, font stacks, sizes, layout and the named colours of a base theme (the dev-portal's), each with a field of the kit. See `src/tokens/README.md`.

## Before and after (step 3.3)

The toolbar's **Compare** switch (`themeCompare` global, `src/compare/`) draws the story on the draft's base theme and on the draft, side by side or behind a draggable divider. See `src/compare/README.md`.

## New theme

The panel's **New from…** button (`src/newtheme`) picks a base, asks for a name and an id that is not yet in the registry (`^[a-z][a-z0-9-]*$`), and replaces the draft with a new one: empty and extending the base, or a full copy (every value of the base, its `extends` chain merged in, in the patch). The previous draft and its undo history are dropped.

## Save to repo (theme-builder-1 4.5)

`server.js` is loaded by `preset.js` through `experimental_serverChannel`, so it exists in `storybook dev` only. The panel shows **Save to repo** when the manager runs with `CONFIG_TYPE === 'DEVELOPMENT'` (`registerThemeBuilder({ serverPresent })`); a static build hides it.

- The manager emits `agrippa/theme-builder/save` `{ requestId, definition, confirm }`; the server answers `agrippa/theme-builder/saved` with the same `requestId`: `{ ok, file, created, diff }`, `{ ok: false, error }` or `{ ok: false, confirm: { apps } }`.
- The server accepts only an id matching `^[a-z][a-z0-9-]*$`, checks the file stays inside `src/themes/`, validates with `parseThemeDefinition` (built from the TypeScript source with esbuild) and writes `src/themes/<id>.json` with two-space formatting. The panel shows the file and a git summary (`new file`, or `git diff --shortstat`).
- `agrippa`, `dev-portal` and `epic-tracker` need a confirmation that names the apps using them.
- The registry loads every file of `src/themes` (`src/theme/registry/files.ts`); see `src/themes/README.md`.

## Browser tests

`yarn test:addon` (`scripts/test-addon.mjs`, in `ci:local` after `build:storybook`) serves the built Storybook and drives it with Playwright: opens the Theme panel, edits `primary.main` and checks the computed background of the atoms sheet's avatar (drawn in `palette.primary.main`) changes, undo and redo, the share link (and that a new page opens the same draft), JSON export and JSON import. It needs a browser (`npx playwright install chromium`); `--no-build` reuses `storybook-static`. Theme files are read with `import.meta.glob` in the preview only; the manager bundle lists the built-in themes as bases.
