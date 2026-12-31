# AGENTS.md

Guidance for coding agents working in `@agrippa-io/react-components` (Storybook project and design system library, port 4503). Yarn classic, Node 24.x. Read the workspace `CLAUDE.md` too.

## Commands

```bash
yarn install
yarn start:storybook      # Storybook on http://localhost:4503
yarn build:storybook
yarn test:coverage        # vitest unit project, 100% coverage gate
yarn test:storybook       # story smoke tests (npx playwright install chromium once)
yarn lint                 # eslint, fixes in place
yarn format:check         # prettier
yarn build                # tsc + vite library build
yarn size                 # bundle budget
yarn docs:check
yarn ci:local             # all of the above, as CI runs them; push with `ci-local push`
```

Single test: `yarn vitest run --project unit path/to/file.test.tsx`.

## Layout

- `src/components/{atoms,molecules,organisms,templates}/<Name>/`: one folder per component with `<Name>.tsx`, `.test.tsx`, `.stories.tsx`, optional `.ui.ts`, `index.ts`, `README.md`. Product components go under `portal/` or `tracker/` in a level.
- `src/kits`: `@agrippa-io/ui-test` kits. `src/theme`: shared MUI themes. `src/hooks`: headless hooks (chat).
- `.storybook/`: Storybook config. `docs/`: this repo's docs; `docs/adding-a-component.md` is the step-by-step guide.
- Entry points are listed in `vite.config.ts` and `package.json` `exports`.

## Rules (design system standard, `docs/design-system/STANDARD.md` in the workspace)

1. **Level test.** Atom: one element, no child components. Molecule: atoms with one job. Organism: the full UI of one panel with its own states. Template: a page shell with slots, no data. No other levels.
2. **Imports.** React, MUI, emotion and this library only. No router, store, data layer, app module or other `@agrippa-io/*` runtime library. A level imports only its own level and below (`template → organism → molecule → atom`).
3. **Props.** Exported `<Name>Props`, plain view models, `on<Event>` callbacks, `sx` and `className` passed through, no `any`, no default export. No navigation, mutation or fetching; links via the provider's link component; time via `now()` or a prop; permissions arrive as `disabled`, `hidden` or `deniedReason`.
4. **Look differences** are a prop or a theme token, never a fork. Use theme `tokens` for status and chart colours. User-visible text is a prop with an English default.
5. **Ids.** Never rename or remove a `data-ui`, `data-testid` or `data-status` value; a kit moves with its component.
6. **Stories.** Titles `Atoms/<Name>`, `Molecules/<Name>`, `Organisms/<Generic|Portal|Tracker>/<Name>`, `Templates/...`, `Themes/<Name>`. A `Default` story always; an organism also `Loading`, `Empty`, `Error`, `Denied`, `LongContent` where they apply. Fixed fixtures, no hard-coded theme.
7. **Style.** No semicolons; prettier and eslint must pass. Coverage stays at 100%.

## Before you push

`yarn ci:local` must pass. Do not disable a lint rule to get past an import violation; fix the component. See `docs/adding-a-component.md`.
