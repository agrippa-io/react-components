# Changelog

All notable changes to `@agrippa-io/react-components` will be documented in
this file.

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/),
and the project adheres to [Semantic Versioning](https://semver.org/).

Released versions are auto-tagged by the `publish-prod` workflow. See
[RELEASE.md](./RELEASE.md) for the full release process. Each tagged version
also has an auto-generated GitHub release with PR-derived notes — use those as
the source of truth for the exact commits in a release. This file is for
notable cross-cutting changes that span multiple PRs / multiple releases and
benefit from a hand-written narrative.

## [Unreleased]

### Added

- `@agrippa-io/react-components/tracker`: the `ContributionGraph` Year menu (the last 12 months or a calendar year with contributions): `years`, `ContributionRange.year` and `onRangeChange(kind, year?)`. design-system-tracker-1 4.7.
- `@agrippa-io/react-components/tracker`: the run and queue organisms `RunsTable`, `RunGraph`, `RunShellList`, `JobDetail`, `CiQueuePanel`, `MergeQueuePanel` and `MergeEdgesSection`, with their label maps and formatters. design-system-tracker-1 4.6.
- Theme builder: export and import W3C design tokens and Figma variables (theme-builder-1 fu-8), in `addons/theme-builder/src/interchange`.
- Theme builder (theme-builder-1): a Storybook addon (panel and toolbar tool) in `addons/theme-builder` that edits a theme live, checks contrast, and creates, shares, exports and saves themes. Released as 0.12.0. Guide: [docs/theme-builder.md](./docs/theme-builder.md). `DesignThemeProvider` accepts `?designTheme=` in dev mode only.

- `@agrippa-io/react-components/provider`: the `DesignSystemProvider` on its own subpath, so an app can mount it without the root export (which bundles mjml). design-system-tracker-1 2.1.

## [0.8.0] - 2026-12-28

### Added

- `FieldText` shows a value suggested for its field when a `SuggestionBoxProvider` is present and the field sits in a `Panel` (ui-agent-assist-1 fu-11).
- `uiProps` takes a `custom` option that renders `data-ui-custom` (ui-agent-assist-1 fu-5).

## [0.7.0] - 2026-12-26

### Changed

- The optional peers accept `@agrippa-io/platform-contracts` `^1.5.0 || ^2.0.0 || ^3.1.0 || ^4.0.0` and `@agrippa-io/realtime-client` `^1.0.0 || ^2.0.0 || ^3.0.0`, so an app on contracts 3 or 4 (zod 4) needs no npm override. Only the contracts' chat types are imported (types only), and they are unchanged in 4 (zod-4-1 fu-7).

### Changed

- `zod` devDependency moves from `^3.23.8` to `^4.0.0` (zod-4-1 6.1). Nothing in `src/` imports zod, so the published API is unchanged.

## [0.6.0] - 2026-12-24

### Added

- **`/ui` subpath** (ui-contract-1 fu-3): `uiProps`, `UI_ATTR` and the other
  `data-ui` constants and `Panel`, browser-safe (no mjml), so an app drops its
  local copy of `uiProps`.

- **`/kits` subpath**: UI test kits (named actions and checks) published with the
  components, from `@agrippa-io/react-components/kits`. Field kits: text, select,
  checkbox, date, autocomplete. Composite kits: payment, address, dataTable,
  confirmDialog. Each kit has self-tests run against its story or mock page with
  `@agrippa-io/ui-test`. See [src/kits/README.md](./src/kits/README.md).

### Security

- **`useChat` hardening** (`/chat`, realtime-security-1 11.2): `chat.*` is
  accepted only on the conversation's own topic (a user-target or other-topic
  message is dropped) and, when the client reports `src`, only from `chat`.
  New exports `CHAT_PRODUCER` and `REALTIME_PRODUCER`; `ChatRealtimeMessage`
  gains `src`; `FakeChatRealtime.emitRaw` for tests.

### Added

- `@agrippa-io/react-components/kits`: UI test kits for the field components (`textKit`, `selectKit`, `checkboxKit`, `dateKit`, `autocompleteKit`), each with self-tests (ui-test-kits-1 3.1).

## [0.5.0] - 2026-12-24

### Added

- `ui` and `sensitive` props, `Panel` and `uiProps` (#83).
- `FieldSelect`, `FieldCheckbox` and `FieldDate`, with `ui` props (#84).
- `NotificationList`: `renderMeta` slot (#81).

## [0.4.0] - 2026-12-21

### Added

- **`UsageDonut`** (root and `/usage`): a small SVG ring of the percent of a
  window used, with a centre label and a colour per tier: green under 50,
  blue to 80, amber to 100, red above (#76).
- **`useChat` reports the connection** (`/chat`): `ChatSnapshot` gains
  `connection` and `reconnecting`, and `ChatRealtimeSource` an optional
  `state` (#62).

### Changed

- `useChat`'s `live` is true only while the subscription is held **and** the
  connection is open, so it turns false during a drop. A source that reports
  no state counts as open, as before (#62).

### Tooling

- One `verify` workflow replaces the per-gate CI jobs, with `yarn ci:local`
  for the same gates on a developer machine (#74, #75, #77).
- CI validates `deploy.yaml` with deploy-kit (#73). Image builds can dispatch
  the GitOps bump through a GitHub App (#72) and take `GOOGLE_MAPS_API_KEY`
  as a BuildKit secret (#78).

## [0.3.0] - 2026-12-17

### Added

- **`/notifications` subpath**: `NotificationBell` and `NotificationList` from
  `@agrippa-io/react-components/notifications`, without the rest of the root
  bundle.

### Changed

- The optional peer `@agrippa-io/realtime-client` accepts `^2.0.0` as well as
  `^1.0.0` (types only).
- `"sideEffects": false`, so bundlers can drop unused components.

## [0.2.0] - 2026-12-16

Includes what shipped in 0.1.0, which had no section of its own.

### Added

- **Shared theme** (`src/theme`): the light and dark sky MUI themes that
  react-dev-portal and react-docs each kept a copy of, with `getTheme(mode)`
  and `resolveThemeMode`. Exported from the root and from the new
  `@agrippa-io/react-components/theme` subpath (MUI-only bundle).

### Changed

- **`useChat` types from the shared packages** (`/chat`): `ChatApiMessage` is
  the contract's `ChatMessage` (`@agrippa-io/platform-contracts/chat`),
  `ChatApiMessageDeleted` its `ChatMessageDeleted` fields, and the realtime
  shapes (`ChatRealtimeMessage`, the new `ChatRealtimeState`,
  `ChatRealtimeSource` callbacks) come from `@agrippa-io/realtime-client`.
  Type-only imports: both are optional peer dependencies for the types, and
  nothing new is bundled. `onStateChange` handlers now take the client's
  `ConnectionState` rather than `string`.

### Tooling

- **Storybook 7.6.6 → 9.1.x**. Migrated through SB 8 as an intermediate stop
  before landing on 9. CSF 3 (`Meta` / `StoryObj`) replaces the deprecated
  CSF 2 (`ComponentMeta` / `ComponentStory`) across all 13 story files. MDX1
  support and `addon-essentials` consolidated into core.
- **Storybook builder: webpack5 → Vite**. Aligns Storybook with the existing
  Vite library build, eliminates the SWC compiler + `@svgr/webpack` toolchain,
  ~3× faster preview cold start.
- **`@storybook/addon-vitest`** added. Every story is now a Vitest smoke test
  running in real Chromium via Playwright; `play()` interactions execute as
  test assertions.
- **Vitest 1.x → 3.x** for compatibility with `@storybook/addon-vitest`.
- **Node 18 → 24** (`.nvmrc` and Dockerfile base image).
- **CRA removal**. `react-scripts`, `@storybook/preset-create-react-app`,
  `babel-plugin-named-exports-order`, and the `*:app` scripts dropped. The
  project never used CRA at runtime — it was vestigial scaffolding.
- **Jest removal**. `jest`, `ts-jest`, `@types/jest`, and the `test:jest`
  script dropped. Tests are Vitest. `setupTests.ts` now uses the
  jest-dom-for-Vitest entry point (`@testing-library/jest-dom/vitest`).
- **Other vestigial deps removed**: `@babel/core`, `webpack`, `prop-types`,
  `web-vitals`.

### Build / bundle

- **Library externalizes consumer-controlled packages** (React, React DOM,
  MUI, Emotion, Redux Toolkit, react-redux, react-hook-form, react-html-email,
  react-input-mask) via `rollupOptions.external`. Bundle size dropped
  significantly and consumers no longer risk "Invalid hook call" /
  multiple React instances. Matching `peerDependencies` declared in
  `package.json`.
- **`tsconfig.prod.json` target ES5 → ES2020**. Eliminates polyfilled emit for
  `async/await`, `Map`, optional chaining, etc. — all consumers have these
  natively.
- **Storybook build chunking**. The `iframe.js` blob is split into
  `vendor-react`, `vendor-mui`, `vendor-emotion`, `vendor-redux`, and
  `vendor-storybook` chunks via `manualChunks` for better caching and
  parallel loading.

### CI / release

- **GitHub Actions workflows added**: `verify.yml` (PR validation + canary
  publish), `release.yml` (push-triggered publish to `dev`/`staging`/`latest`),
  `release-stage.yml` (operator-dispatched release branch cut + draft PR to
  `main`).
- **Docker publish to AWS ECR** added to `publish-prod` via OIDC. Multi-stage
  Dockerfile uses BuildKit secret mount for the npm token (never written to
  an image layer).
- **`yarn build:storybook` runs in the `validate` CI job** to catch broken
  `.storybook/main.js` config before publish.
- **Playwright browsers cached** in CI via `actions/cache@v4` keyed on
  `yarn.lock`. Saves ~25s per run on cache hits.
- **Per-job permissions** declared as least-privilege on every workflow.
  Workflows requiring downstream chains (e.g. `cut-release-branch` →
  `publish-staging`) use a fine-grained PAT (`RELEASE_TOKEN`) since the
  default `GITHUB_TOKEN` does not trigger downstream workflows.

### Conventions

- **Branch model: Gitflow**. `feature/*` → `develop` → `release/*` → `main`,
  with `hotfix/*` from `main`. Each branch maps to an npm dist-tag
  (`canary`/`dev`/`staging`/`latest`). See [RELEASE.md](./RELEASE.md).
- **Story file imports**: from the framework package
  (`@storybook/react-vite`), not the renderer (`@storybook/react`).
  Enforced by `eslint-plugin-storybook@9` `no-renderer-packages` rule.
- **Autodocs**: opted in globally via `tags: ['autodocs']` in
  `.storybook/preview.js`. Stories opt out per-meta with `tags: ['!autodocs']`.

### Known issues / deferred work

- **`react-html-email@3.0.0`** declares peer `react@^16`, project runs on
  React 18. Works in practice but is the most likely React 19 upgrade
  blocker. Used only by `EmailSignupWelcome`. Replacement candidate:
  `@react-email/components`.
- **`@mui/x-data-grid@^5`** is two majors behind current (`^7`). Bump is a
  separate "MUI upgrade" project — the v5 → v7 path includes API changes in
  column definitions, row models, and the slot system.
- **`@agrippa-io/storybook-mui-5`** is still in devDependencies although nothing imports it
  since `DecorateThemeProvider` and the `ControlNested` stub were removed; drop it with the next
  lockfile change.
- **Yarn `resolutions` pinning `@types/react@18`** is a band-aid for
  transitive `@types/*` packages that depend on `@types/react@19`. Review
  every ~6 months as those packages release fixes.
