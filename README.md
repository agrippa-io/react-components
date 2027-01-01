# @agrippa-io/react-components

## Overview

A React component library that extends Material UI, developed and previewed
through Storybook, and published as a private package to npm under the
`@agrippa-io` scope.

> **Releases & CI/CD:** see [RELEASE.md](./RELEASE.md) for the branch model
> (gitflow), GitHub Actions workflows, npm dist-tag strategy, dev tooling
> stack, and the operator runbook for cutting a release.

## Use cases

- **Build an app screen from shared parts.** An app developer installs `@agrippa-io/react-components` and imports atoms, molecules, organisms and page templates (profile, checkout, usage tiles, chat) that already follow the platform theme.
- **Browse and try components.** A designer or developer opens the Storybook (port 4503) to see every component's stories and controls.
- **Check a change visually and by interaction.** A contributor edits a component and runs its stories headless in Chromium; stories with a `play()` function assert the interactions.
- **Render emails.** A service imports the MJML-based templates (for example the sign-up welcome) from the package root to build HTML.
- **Use pieces without the whole package.** Browser and React Native apps import a level (`/atoms`, `/molecules`, `/organisms`, `/templates`, `/portal`, `/tracker`) or the `/usage`, `/chat/ui`, `/chat` and `/theme` subpaths, which carry no Node-only code.
- **Theme an app.** An app picks one of the registered themes (`agrippa`, `epic-tracker`, `dev-portal`) or registers its own definition; see [`docs/themes.md`](docs/themes.md).

## User guide

The deployed surface is the Storybook; the package itself is used from code.

1. Run `yarn install`, then `yarn start`. Storybook opens at http://localhost:4503.
2. The **sidebar** has **Components**, by atomic level (atoms, molecules, organisms, templates), **Themes** (palette, typography, tokens, components, and the **Guide**) and **Hooks**. Open one to see its stories.
3. The **canvas** shows the component. The **Controls** panel changes props live; the **Actions** panel lists the handler calls; the **Interactions** panel replays a story's `play()` steps. There is no Docs tab: the docs addon is not installed.
4. Use the toolbar to change the preview background and the viewport size, and to turn on the grid, measure and outline tools. The **Theme** and **Mode** menus switch the registered theme and light/dark/system; **All themes** shows a story once per theme (see Theme and mode in Storybook).
5. For the map stories (`MapGoogle`, `GooglePlacesAutocomplete`, `PlaceList`), put a restricted key in `.env` as `STORYBOOK_GOOGLE_MAPS_API_KEY` (see Google Maps API key); without it the stories render but Google calls fail.
6. To use a component in an app: `npm install @agrippa-io/react-components`, then `import { Button } from '@agrippa-io/react-components'`, or a subpath such as `@agrippa-io/react-components/usage` in a browser bundle.

## Architecture

One repo, two outputs from one source tree under `src/`: the library (`vite build` produces ES and CJS bundles, types and the subpath entries in `dist/`) and the Storybook (`storybook build` produces `storybook-static/`, served by nginx in the image). Components are organized as atoms, molecules, organisms and templates over Material UI; headless hooks (`useChat`) and non-component logic (form helpers, the Google Maps service) sit beside them. The library has no server and no storage; a published version is the contract for every consuming app.

```mermaid
flowchart LR
  Src[src: atoms, molecules, organisms, templates, hooks] --> Lib[dist: package + subpaths]
  Src --> SB[Storybook :4503]
  Lib -->|npm @agrippa-io/react-components| Apps[react-dev-portal and other apps]
  SB --> Dev[developers and designers]
  SB -.->|map stories| Maps[Google Maps API]
```

The sections below describe each part in detail.

## Dependencies

| Dependency | Kind | Used for | Env var |
| --- | --- | --- | --- |
| Google Maps API | external | the map and places stories (browser key restricted to the Storybook origin) | `STORYBOOK_GOOGLE_MAPS_API_KEY` |
| material-ui | library | the base components every component extends |  |
| mjml | library | email template rendering (Node only; not in the browser subpaths) |  |

### Theme and mode in Storybook

The toolbar has a **Theme** menu (every theme in the registry, read when the preview loads, so a registered draft appears with no other change) and a **Mode** menu (light, dark, system). A decorator in `.storybook/preview.js` wraps each story in `DesignSystemProvider` and `DesignThemeProvider`. The choice is kept in the URL (`?globals=theme:epic-tracker;mode:dark`, which wins) and in local storage (the last choice, for the next visit). The logic is in `src/storybook/themeToolbar.ts`.

**All themes.** The last Theme choice, "All themes" (`globals=theme:all`), renders the story once per registered theme in a labelled grid (`<theme> · <mode>`). The **Grid** menu (`split:on`) adds a light and a dark cell per theme; with it off, each cell uses the selected Mode. The cell list is `gridCells` in `src/storybook/themeToolbar.ts`.

Four pages under **Themes** show the selected theme and mode (`src/storybook/themes/`): **Palette** (MUI palette swatches), **Typography** (every variant with font, size and weight), **Tokens** (`theme.tokens`: status, chart, surface, line, font, size and any extra group) and **Components** (one of each MUI component the apps use). They read the theme with `useTheme`, so a theme added to the registry appears in them with no other change.

## Technology stack

| Layer        | Tools                                                                |
| ------------ | -------------------------------------------------------------------- |
| Runtime      | React 18, Material UI 5, React Hook Form                             |
| State        | Redux Toolkit, react-redux                                           |
| Tests        | Vitest 3 (unit + story smoke tests via `@storybook/addon-vitest` running in real Chromium via Playwright) + React Testing Library |
| Library build| Vite (`vite build` produces `dist/index.es.js` + `dist/index.cjs.js` + types) |
| Dev surface  | Storybook 10 with the **Vite builder** (`@storybook/react-vite` + `vite-plugin-svgr`) |
| Lint/format  | ESLint (flat-extending config) + Prettier (`yarn lint`, `yarn format`)|
| Hooks        | Husky pre-commit (lint-staged) + pre-push (format + lint)            |
| Node         | Pinned to `24.x` via `.nvmrc` (use `nvm use` before installing)      |

For why the Vite builder, the `vite-plugin-svgr` config, and the autodocs
opt-in/out pattern are there, see the "Dev tooling stack" section in
[RELEASE.md](./RELEASE.md).

## Releases

Commits MUST be signed. Configure SSH commit signing once per machine:

```bash
git config --global gpg.format ssh
git config --global user.signingkey /PATH/TO/.SSH/KEY.PUB
git config --global commit.gpgsign true
```

The release pipeline (canary on PR, dev on `develop`, staging RC on
`release/*`, latest on `main`) is documented in [RELEASE.md](./RELEASE.md).

## Bundle budget (ops-coverage-1)

A library has no page to measure, so there is no telemetry here; the budget is on the published `dist/` only. `size-limit` (`size-limit` in `package.json`) caps `dist/index.es.js` (the whole library) and the total of `dist/*.js` (every entry and shared chunk), brotli, at today's size plus 10%. Each design-system entry point (`atoms`, `molecules`, `organisms`, `templates`, `portal`, `tracker`, `email`) has its own entry, capping its `dist/<entry>.es.js` file (a thin re-export; the weight sits in shared chunks, which the total covers). `ci:local` runs `yarn size` after `yarn build`; a PR that grows the published JS past it fails. Raise a limit only with a reason in the PR.

## Google Maps API key

The `MapGoogle`, `GooglePlacesAutocomplete` and `PlaceList` stories call the
Google Maps JavaScript and Places APIs. The key is **never committed**:

- `config/MapGoogle.config.ts` reads `STORYBOOK_GOOGLE_MAPS_API_KEY` from
  `import.meta.env`. Storybook's Vite builder exposes `STORYBOOK_*` vars to
  stories, so this works in `yarn start:storybook`, `yarn build:storybook` and
  the Vitest story project.
- The library build (`yarn build`) exposes only `VITE_*` vars, so the published
  package always exports `MapGoogleConfig.apiKey === ''`. Consumers pass their
  own key through the components' `config` prop.
- Without the var the stories still render; Google requests just fail.

| Where | How to set it |
| ----- | ------------- |
| Local dev | `cp .env.example .env` and fill in `STORYBOOK_GOOGLE_MAPS_API_KEY` (`.env` is git-ignored and docker-ignored). |
| Storybook image (`Dockerfile`) | `docker build --secret id=google_maps_api_key,src=<file> …`. Optional. |
| CI image build (`.github/workflows/image.yml`) | Repo secret `GOOGLE_MAPS_API_KEY`. The workflow passes it to the shared `image-build.yml` as its second BuildKit secret (`buildkit-secret-2-name: google_maps_api_key`, next to `npm_token`). While the repo secret is unset the deployed Storybook has no Maps key. |

A browser key always ends up in the built JS of the static Storybook site, so
its protection is the **restriction**, not secrecy: limit it to the Maps
JavaScript API and Places API, and to HTTP referrers `http://localhost:4503/*`
plus the deployed Storybook origin.

### Rotation checklist

> **Operator walkthrough:** the step-by-step rotation of both leaked keys (exact
> console paths, commands that never print the key, checks) is the internal
> recipe [`operator-rotate-leaked-maps-and-grafana-keys`](https://github.com/agrippa-io/node-service-docs/blob/develop/docs/recipes/operator-rotate-leaked-maps-and-grafana-keys.md)
> (`operator-actions-0` 3.10). Change it along with this section.

Two keys were committed earlier and **stay readable in git history and in
published npm versions** (`dist/` bundles from 2023–2024 and every version
that exported `MapGoogleConfig`). History is not rewritten, so **rotating is
the real fix**:

| Fingerprint | Where it leaked |
| ----------- | --------------- |
| `AIzaSyAc…3K3o` | Story files, `src/features/MapGoogle/config`, committed `dist/` bundles (2022-11 → 2024-01: `d49591d`, `7606c08`, `66555b0`, `c55c896`) |
| `AIzaSyBT…MFU4` | `config/MapGoogle.config.ts` (`c55c896`, 2024-01 → removed in deployment-e2e-cloud-1 3.8) |

1. Google Cloud console → **APIs & Services → Credentials**, in the project
   that owns the keys (search for the fingerprints above). Note each key's
   name and current restrictions.
2. **Create a new key** (or use *Regenerate key* on the current one), restrict
   it to *Maps JavaScript API* + *Places API* and to the HTTP referrers above.
3. Put the new value where it is read: your local `.env`, the
   `GOOGLE_MAPS_API_KEY` repo secret (for the image build), and the
   `docker build --secret` file for manual image builds. Never paste it into a
   tracked file.
4. **Delete** both old keys (or, if something still needs them for a short
   overlap, restrict them to no APIs first, then delete). Check the API
   dashboard shows no traffic on the old keys afterwards.
5. Run `yarn start:storybook` and open *MapGoogle* and *GooglePlacesAutocomplete*
   to confirm the new key works.

The gitleaks job in CI (`.github/workflows/verify.yml`) fails a PR that adds a key.

## Project architecture

All implementation lives under `src/`:

- `index.ts` — package entry point (the `main` export).
- `assets/` — JavaScript-importable assets (`.svg`, `.json`).
- `components/` — React components, organized by Atomic Design.
- `hooks/` — headless React hooks (no DOM), shared with React Native (`useChat`).
- `services/` — non-component logic (form helpers, Google Maps service, etc.).
- `features/` — feature-scoped composition.

### Atomic Design

To add a component, follow [`docs/adding-a-component.md`](docs/adding-a-component.md); agents also read [`AGENTS.md`](AGENTS.md).

Components are organized by [Atomic Design](https://atomicdesign.bradfrost.com/chapter-2/):

- `atoms` — lowest-level UI elements (`Link`, `Button`, `Typography`).
- `molecules` — composed of 2+ atoms (`FieldText`, `FieldCreditCardNumber`).
- `organisms` — composed of atoms/molecules (`UserProfilePanel`,
  `PaymentCreditCardForm`, `NavigationSidebar`).
- `templates` — full-page or top-level compositions (`UserProfilePage`,
  `CheckoutPaymentPage`, email templates like `EmailSignupWelcome`).

### Material UI

The library extends [Material UI](https://mui.com/) — components are typically
thin wrappers that add app/organization-specific behavior on top of MUI
primitives. Useful references:

- [MUI components](https://mui.com/material-ui/all-components/)
- [MUI theming](https://mui.com/material-ui/customization/theming/)

Storybook serves as both the component playground and the visual diff surface
for theming changes.

### Usage metering

`molecules/Usage` holds `UsageTile` (a value against its limit), `QuotaBar` (a
quota as a bar) and `UsageChart` (a stacked time series in plain SVG, with no
chart dependency). They take the shapes `node-service-usage` returns (decimal
strings, `series[]`, `quotas[]`). They are exported from the package root and
from the `@agrippa-io/react-components/usage` subpath, which needs only React
and MUI: a browser app imports the subpath so it doesn't bundle the root's email
renderer (mjml is Node-only). See
[`src/components/molecules/Usage/README.md`](./src/components/molecules/Usage/README.md).

### Chat

`molecules/Chat` holds the chat UI kit (chat-1). `ConversationList` shows the
viewer's conversations with unread and mention badges, the last message and
presence. `MessageList` shows a conversation with virtual scrolling, older
pages on scroll, day separators, edited and deleted messages, read markers and
pending and failed sends. `Composer` is the input, with `@` mentions, Enter to
send and an optimistic send with retry. They are exported from the package root
and from the `@agrippa-io/react-components/chat/ui` subpath, which needs only
React and MUI: a browser app imports the subpath so it doesn't bundle the root's
email renderer (mjml is Node-only). See
[`src/components/molecules/Chat/README.md`](./src/components/molecules/Chat/README.md).

### Chat hook

`hooks/chat` holds `useChat`, a headless hook for one conversation: ordering by
`seq`, dedupe by client message ID, optimistic sends with retry, and gap fill
from history after a reconnect or a truncated resume. It imports React only and
is also published as the `@agrippa-io/react-components/chat` subpath, so React
Native apps use it without the web components. See
[`src/hooks/chat/README.md`](./src/hooks/chat/README.md).

### Theme

How a theme is defined and added: [`docs/themes.md`](docs/themes.md). `theme` holds the shared light and dark MUI themes (`lightTheme`,
`darkTheme`, `getTheme(mode)` with `'system'` following the OS), AA-checked in
both modes. They are exported from the package and from the
`@agrippa-io/react-components/theme` subpath, which imports MUI only. See
[`src/theme/README.md`](./src/theme/README.md).

### Entry points by level (design-system-1 2.1)

`@agrippa-io/react-components/atoms`, `/molecules`, `/organisms`, `/templates`,
`/email`, `/portal`, `/tracker` and `/provider` (`DesignSystemProvider`, `useDesignSystem`, `AppLink`, `useNow`: the link, the clock and the theme an app passes once) each export one folder of the tree, so a
browser app imports a level without the root's email renderer. None of them pulls
`mjml` (`src/entryPoints.test.ts` walks each entry's imports); `/templates` and
`/email` use the `@faire/mjml-react` components only. `/portal` and `/tracker`
are the places for the dev portal's and the Epic Tracker's own components (empty until they move in). The root export and the older
subpaths are unchanged.

### Email templates (MJML)

Email templates under `src/components/templates/email/**` are authored as
React components using [MJML](https://mjml.io/) — a markup language that
compiles to email-safe, responsive HTML and handles the cross-client quirks
(Outlook desktop conditional comments, hybrid responsive layouts, dark-mode
media queries, etc.) that hand-rolled HTML emails get wrong. The library used
is [`@faire/mjml-react`](https://github.com/Faire/mjml-react), which exposes
MJML tags as React components.

Useful references:

- [MJML documentation](https://documentation.mjml.io/) — component reference
  (`mj-section`, `mj-column`, `mj-text`, `mj-button`, …) and attribute list.
- [MJML online editor (`mjml.io/try-it-live`)](https://mjml.io/try-it-live) —
  paste raw MJML and see the compiled HTML, useful for prototyping a layout
  before porting it into JSX.
- [`@faire/mjml-react` README](https://github.com/Faire/mjml-react#readme) —
  the JSX-to-MJML mapping (each `<MjmlSection>` becomes `<mj-section>`, etc.)
  and the `render()` / `renderToMjml()` helpers.

**Rendering paths.** The compile step has two flavors:

| Context              | API                                                       |
| -------------------- | --------------------------------------------------------- |
| Node (sending email) | `@agrippa-io/react-components`'s `renderReactEmail` util → `@faire/mjml-react`'s `render()` (synchronous, uses the Node `mjml` package internally) |
| Browser (Storybook)  | `renderToMjml()` → `mjml-browser` (default export is **async** — `await` the Promise) |

The split exists because `@faire/mjml-react`'s `render` transitively imports
`html-minifier` → `clean-css`, which references Node globals (`process`,
`os.EOL`) and won't run in the browser. Stories sidestep this by composing
`renderToMjml` with `mjml-browser` and rendering the compiled HTML inside an
`<iframe srcDoc={...}>` for a true visual preview. `EmailSignupWelcome.story.tsx`
is the reference implementation; copy its `EmailPreview` shape for new email
stories.

## Getting started

```bash
# 1. Clone
git clone git@github.com:agrippa-io/react-components.git
cd react-components

# 2. Use the project's pinned Node version (24.x)
nvm use            # reads .nvmrc

# 3. Install dependencies (Yarn classic v1)
yarn

# 4. Install Playwright Chromium for story smoke tests (one-time, ~90 MB)
npx playwright install chromium

# 5. Start Storybook on http://localhost:4503
yarn start
```

> The Playwright install in step 4 is only needed if you'll run `yarn test`
> — it powers the story smoke tests added by `@storybook/addon-vitest`.
> Skip it if you only need the Storybook dev server.

## Local hooks

Husky + lint-staged are wired up by `yarn install` (via the `prepare` script).
Configuration lives in `.lintstagedrc`:

```jsonc
{
  "*.{ts,tsx}": [
    "yarn format",                                    // Prettier write
    "yarn lint",                                      // ESLint --fix
    "./node_modules/.bin/vitest related --run --passWithNoTests"  // tests touching staged files
  ]
}
```

`vitest related` only re-runs tests whose dependency graph touches the staged
files, so the pre-commit hook stays fast as the suite grows.

The `pre-push` hook runs `yarn format` + `yarn lint` against the entire repo
and aborts the push if either modified files (so you can stage + commit them
before pushing again). This guarantees the push will pass the CI `format:check`
and `lint` gates.

> ⚠ Use `git commit --no-verify` only on feature/work branches when you have a
> good reason — never on `main` or `develop`. Bypassing the hook risks
> introducing mal-formatted code or failing tests into shared branches.

## Available scripts

### Primary

| Script             | What it does                                                     |
| ------------------ | ---------------------------------------------------------------- |
| `yarn start`       | Alias for `yarn start:storybook`. Default dev surface.           |
| `yarn build`       | `tsc -p tsconfig.prod.json && vite build` — produces `dist/`.    |
| `yarn test`        | `yarn test:coverage && yarn test:storybook`: the same two steps `ci:local` runs, so the cloud `verify` job gates only the unit project (the browser project's v8 coverage is not stable, and a merged report dropped branches at random). |
| `yarn test:coverage` | The unit project with coverage, gated at 100 / 100 / 100 / 100 (lines, branches, functions, statements) over `src`, minus stories, fixtures, type-only files and barrels. `ci:local` runs it. A guard that cannot be reached is marked `/* v8 ignore next -- @preserve */`. |
| `yarn test:storybook` | The Storybook interaction tests: every story runs headless in Chromium (`@storybook/addon-vitest`), and a story with a `play()` function has its interactions executed and asserted. `ci:local` runs it after the unit gate. This is the library's end-to-end suite (test-coverage-1 D4); the epic tracker's `test.integration` audit check counts the story files with a `play` function. |
| `yarn test:watch`  | `vitest` in watch mode.                                          |
| `yarn test:ui`     | Vitest's browser UI for inspecting tests interactively.          |
| `yarn lint`        | `eslint . --ext .ts,.tsx --fix` — lint with auto-fix.            |
| `yarn format`      | `prettier --write` against `src/**/*.{ts,tsx}`.                  |
| `yarn format:check`| `prettier --check` (same paths). Used by CI gating.              |

### Storybook

| Script                | What it does                                                  |
| --------------------- | ------------------------------------------------------------- |
| `yarn start:storybook`| `storybook dev -p 4503` — dev server on port 4503.            |
| `yarn build:storybook`| `storybook build` — produces `storybook-static/`.             |

### Story screenshots

- `yarn test:storybook` — story smoke tests, once per registered theme and mode (a theme added to the registry is covered with no other change).
- `yarn test:visual` — capture every story per registered theme and mode in the pinned Playwright container and compare with `__screenshots__/` (part of `ci:local`; needs Docker).
- `yarn test:visual:update` — rewrite the baselines. `yarn test:visual:update --theme <id>` writes only that theme's (a theme just saved from the builder); `--theme` works with `yarn test:visual` too. See [`docs/adding-a-component.md`](docs/adding-a-component.md#story-screenshots-d10).

### Release

| Script              | What it does                                                          |
| ------------------- | --------------------------------------------------------------------- |
| `yarn release-stage`| Dispatches the `release-stage.yml` workflow to cut a release branch from `develop`. See [RELEASE.md](./RELEASE.md#release-stageyml--operator-triggered-release-branch-cut). |

### Forking this repo

If you fork this project under a different scope:

1. Update the `name` field in `package.json` to your `@<scope>/<name>`.
2. Set `version` to your starting version (`0.0.1` for a fresh start, or
   `1.0.0` if you're cutting a production release).
3. Run `yarn` to refresh `yarn.lock`.
4. Run `yarn build` to verify the build produces a clean `dist/`.
5. Update the GitHub Actions secrets / variables described in
   [RELEASE.md](./RELEASE.md#required-configuration) for your fork's npm
   organization, AWS account, and release token.

`dist/` is `.gitignore`'d — it is built fresh by `prepublishOnly` on every
publish, so you do not need to commit the build output.

## Learn more

- [React](https://react.dev/) — runtime
- [Material UI](https://mui.com/) — design system base
- [React Hook Form](https://react-hook-form.com/) — form library
- [MJML](https://mjml.io/) — email markup framework
  ([docs](https://documentation.mjml.io/),
  [try-it-live](https://mjml.io/try-it-live),
  [`@faire/mjml-react`](https://github.com/Faire/mjml-react))
- [Storybook 10](https://storybook.js.org/docs/get-started) — dev/preview surface
- [Vitest](https://vitest.dev/) — test runner
- [Vite](https://vitejs.dev/) — library build tool
# node-service-gateway

## Deployment manifest

[`deploy.yaml`](./deploy.yaml) declares what this app is and needs to run: its
name, kind, port, public routes, probes, resources, scaling, secret names (never
values) and dependencies. Where it runs is the environment's business
(`deploy/environments/<env>.yaml` in agrippa-stack); the registry and charts are
generated from the two. Validate it with the rest of the workspace from the
workspace root:

```bash
node deploy/registry/bin/agrippa-registry.js manifests services apps --unique-ports
```

The image's `serve` stage follows the agrippa-web image contract (agrippa-stack
`deploy/charts/agrippa-web`): unprivileged nginx (UID 101) on `$PORT`, a
read-only root filesystem (nginx writes only to `/tmp`, see `nginx/`) and
`GET /healthz` for the probes.

Its port, **4503**, is both the container port and the default local port. It is
unique across the workspace and sits in the range for its kind of service (the
port table under "Port Assignments" in agrippa-stack `CLAUDE.md`); `--unique-ports`
fails if another manifest claims it.

Schema and rules: agrippa-stack `deploy/registry/src/manifest/README.md`.

## Publishing docs

> **Tutorials** (node-service-docs): [Document an application](https://github.com/agrippa-io/node-service-docs/blob/develop/docs/tutorials/01-document-your-service.md#a-library-or-an-application) · [Using the docs](https://github.com/agrippa-io/node-service-docs/blob/develop/docs/tutorials/05-using-the-docs.md) · [all tutorials](https://github.com/agrippa-io/node-service-docs/blob/develop/docs/tutorials/README.md).

This application's page goes to the docs platform (`node-service-docs`) as the
`application` source `react-components`: [`docs/app-manifest.json`](docs/app-manifest.json) says what
the app is for, the routes it serves, the environment it reads and who owns it (format:
node-service-docs `src/lib/appManifest`). **Update the manifest with the app:** a new route
or env var belongs in it too.

The shared [`publish-docs` workflow](https://github.com/agrippa-io/github-actions/blob/main/docs/README.md#reusable-workflow-publish-docsyml) (github-actions `v1.13.0`) does the publishing:

- **Pull requests:** job `publish-docs` in `.github/workflows/verify.yml`, after `ci-ok`,
  checks the app manifest and dry-runs the publish: the request is validated, nothing is sent.
- **Pushes to `develop`, `release/**` and `main`:** job `publish-docs` in `.github/workflows/release.yml`, after
  its `build` job (lint + test), PUTs the version to `<DOCS_API_URL>/sources/react-components/versions/<version>`, where
  `<version>` is `<version>-dev.<sha>` on `develop`, the `package.json` version on `main` and `release/**`.
- **Until the four settings below exist** it builds, validates and skips the send with a
  notice. Today that is every run: the docs host isn't deployed yet. It comes with the
  cloud launch, docs-platform-0 slice 17.

| Setting | Kind | Value |
|---|---|---|
| `DOCS_API_URL` | variable | the docs API base, e.g. `https://api.<env>.agrippa.io/docs/v1` |
| `DOCS_TOKEN_URL` | variable | the OIDC token endpoint (client credentials) |
| `DOCS_PUBLISH_CLIENT_ID` | variable | the publishing client's id (scope `docs:publish`) |
| `DOCS_PUBLISH_CLIENT_SECRET` | secret | that client's secret |

They are GitHub Actions organization variables and an organization secret. Slice 17 creates
them along with the docs host and its publishing client; there is nothing to set per repo.

### Publish to your local docs stack

A GitHub runner can't reach your `localhost`, so CI never hydrates a local docs stack. Do it
from the workspace root (`repos-agrippa/`, agrippa-stack `develop`).

1. Start the stack: auth on :4200, authz on :4201, docs on :4370 (`… stack.sh down` stops it).

   ```bash
   STACK_AUTH_DIR=$PWD/services/node-auth-service STACK_AUTHZ_DIR=$PWD/services/node-service-authz STACK_DOCS_DIR=$PWD/services/node-service-docs github-actions/docs/actions/sdk-contract-stack/stack.sh up
   ```

2. Publish this repo:

   ```bash
   npm run docs:publish-local -- --repo apps/react-components
   ```

3. Publish every wired repo:

   ```bash
   npm run docs:publish-local
   ```

4. Validate without sending: it checks the request (there is nothing to build here), needs no token and
   sends nothing. Leave out `--repo` to check every repo; add `--no-build` to skip the build when the
   documents are already built (a repo whose document isn't built then fails with `spec not found`).

   ```bash
   npm run docs:publish-local -- --repo apps/react-components --dry-run
   npm run docs:publish-local -- --no-build --dry-run
   ```

5. Look at it. `curl http://localhost:4370/sources/react-components` lists the versions;
   `…/versions/latest` has the ingest status, counts and diagnostics, and
   `…/versions/latest/app` the manifest as ingested.
   (The docs UI can't read this stack directly yet: node-service-docs sends no CORS
   headers, so a browser on :4504 is blocked.)

Local versions are `<version>-dev.<sha>` (plus `.local.<hash>` for uncommitted changes), so
they never collide with CI's. See [`docs-publish-local.mjs`](https://github.com/agrippa-io/agrippa-stack/blob/develop/deploy/scripts/README.md) for the options.

## Local CI

`npm run ci:local` runs the gates of `.github/workflows/verify.yml` on your machine (lint, type-check, tests with the coverage gate, build). Run it through `ci-local run` / `ci-local push` (`agrippa-io/github-actions`, `ci-local/`), which runs it in a clean worktree and posts the `ci-ok` commit status (epic `ci-cost-1`).

## Runbooks

What to do when this app breaks: [`docs/runbooks`](docs/runbooks/README.md), registered in [`runbook.yaml`](runbook.yaml) and published to the Run Books catalog by CI.

## Theme builder

The **Theme** panel edits a theme live and saves it as a definition. The designer guide, with pictures: [`docs/theme-builder.md`](docs/theme-builder.md), also as the **Themes / Guide** page in Storybook. `yarn docs:screenshots` retakes the pictures.
