# Adding a component

A step-by-step guide to adding a component to `@agrippa-io/react-components`. The rules come from the design system standard (`docs/design-system/STANDARD.md` in the workspace, epic `design-system-1`, decisions D2, D3, D9 and D14). When this guide and the standard differ, the standard wins.

## 1. Choose the level

| Level | Belongs here if… | Examples |
|---|---|---|
| Atom | it renders one thing and takes no child components of its own | status pill, icon, badge, score bar |
| Molecule | it combines atoms to do one job and does not know which screen it is on | panel frame, empty state, confirm dialog, form field |
| Organism | a user would point at it and say "that panel": own title, content and states | access-grants table, run list |
| Template | it lays out a whole page with named slots and no data | app layout, list-and-detail page |

If it could sit on two levels, take the lower one only when it passes that level's test without caveats. Do not add a level. A *page* is not a level: it lives in the app, fetches data, maps it to view models and fills a template.

## 2. Make the folder

```
src/components/<level>/<Name>/
  <Name>.tsx          the component
  <Name>.test.tsx     unit test (100% coverage gate)
  <Name>.story.tsx    stories (Storybook only finds *.story.*)
  <Name>.ui.ts        kit, when the component has one
  index.ts            barrel; consumers import the folder
  README.md           one paragraph, the props, the ids it carries
```

Generic components sit directly under the level; product ones under `portal/` or `tracker/` inside it. Export the folder from the level's `index.ts`.

## 3. Write the component

- Allowed imports: React, `@mui/*`, emotion and this library. **Not** a router, a store, a data layer (`react-query`, `fetch`, API types), an app's `src/...`, or an `@agrippa-io/*` runtime library other than this one's `ui` markers.
- A level imports only from its own level and the levels below: `template → organism → molecule → atom`. Product folders never import the other product's.
- Props: an exported `interface <Name>Props`, plain view models (no API response types), callbacks named `on<Event>`, `sx` and `className` passed through, no `any`, no default export. Prefer a union of literals to a boolean pair; booleans are positive (`disabled`, `loading`).
- Never navigate, mutate or fetch. Links go through the link component of `DesignSystemProvider`.
- Time comes from the provider's `now()` or a prop, never `Date.now()` / `new Date()` in render.
- Permissions stay in the app: take `disabled`, `hidden` or `deniedReason`.
- Look differences between apps are a prop (`variant`, `density`, `tone`) or a theme token, never a fork. Use the theme `tokens` for status and chart colours, not the raw palette.
- Text shown to a user is a prop with an English default.
- Code style: no semicolons, absolute imports where the repo already uses them; run `yarn lint`.

## 4. Ids and kits

A component that carries `data-ui`, `data-testid` or `data-status` keeps it unchanged when it moves here: the UI catalog and the apps' Playwright tests read them. Ids are kebab-case and derive from the component (`data-ui="status-pill"`, state in `data-status`). A component's `@agrippa-io/ui-test` kit lives under `src/kits` and moves in the same PR. Never rename an id in a tidy-up.

## 5. Write the stories

Story titles are fixed: `Atoms/<Name>`, `Molecules/<Name>`, `Organisms/<Generic|Portal|Tracker>/<Name>`, `Templates/<Generic|Portal|Tracker>/<Name>`, `Themes/<Name>`.

- Every component has a `Default` story and one per prop that changes its look; use `args` and `argTypes`.
- Use fixtures with fixed dates and ids. Do not hard-code a theme: stories render in every registered theme and in light and dark.
- An **organism** also has a story for each state it can be in: `Loading`, `Empty`, `Error` (message and retry callback), `Denied` (shows `deniedReason`) and `LongContent`. A missing state is a missing story.
- A template has one story filled with fixture organisms.

## 6. Test and check

```bash
yarn test:coverage     # unit project, 100% lines, branches, functions, statements
yarn test:storybook    # story smoke tests, once per registered theme and mode (needs Playwright Chromium)
yarn lint              # imports and style
yarn ci:local          # everything CI runs; push with `ci-local push`
```

## 7. Pull request checklist

- [ ] Level chosen with the test in section 1
- [ ] Imports pass section 3 (lint is green)
- [ ] Props are view models and callbacks
- [ ] Folder, names and story title follow sections 2 and 5
- [ ] Organisms show every state of section 5
- [ ] Ids and kit unchanged or moved
- [ ] Unit test, story and README present; `ci:local` passes

## Shortcuts for stories and scaffolding

- `yarn new:component <atoms|molecules|organisms|templates> <Name> [--product generic|portal|tracker]` writes the folder from step 2 (component, test, story with its D9 title, barrel, README) and exports it from the level's `index.ts`. An organism's story file starts with `Loading`, `Empty`, `Error` and `Denied` stories.
- `storyTitle(level, name, product)` from `src/storybook` builds the title, and `stateStories<typeof X>({ loading, empty, error, denied })` makes the state stories from the props for each state.
- `src/fixtures` has `defineFixture`, `fixtureId`, `minutesAgo` and the fixed `FIXTURE_NOW`; build story data with them so it never changes between runs.

## Story tests per theme and mode (4.5)

`yarn test:storybook` runs every story once for each registered theme in light and dark: `vite.config.ts` makes one Vitest project `storybook:<theme>:<mode>` per cell from the theme registry (`storyMatrix`, `src/storybook`), and `.storybook/vitest.setup.ts` sets that cell as the story's theme and mode. A theme added with `registerTheme` is covered with no other change. The screenshots below take their cells from the toolbar of the built preview, which reads the same registry.

## Story screenshots (D10)

Every story is captured per theme and mode and compared with the committed baselines in `__screenshots__/<theme>/<mode>/<story-id>.png`. The capture runs in the Playwright container pinned to the installed `playwright` version, so a laptop and CI render the same pixels; no differing pixel is allowed. Animations and transitions are off, and the clock is the provider's fixed `STORY_NOW` (`.storybook/preview.js`).

- `yarn test:visual` builds Storybook and compares. A theme with no baselines yet fails with `no baseline`: run the update and commit them. A change shows as `test-results/visual/<theme>/<mode>/<id>.png` next to the failure message.
- `yarn test:visual:update` rewrites the baselines (and removes those of deleted stories). Commit the PNGs you meant to change, and look at each before you do.
- A story that cannot be made stable (a map, a live chart) opts out with `tags: ['!visual']` and a comment saying why.
- Size: a capture is 800 px wide by default. A story tagged `viewport-desktop` is captured at 1280 px and `viewport-narrow` at 390 px (`templates.story.tsx` has both for every template).
- Docker not running: the step is skipped with a message and `ci-local` posts no `ci-ok`, as for the other Docker checks.
