# src/themes

Theme definitions saved from the Storybook **Theme** panel ("Save to repo", theme-builder-1 4.5). Each `<id>.json` is a `ThemeDefinition` (`src/theme/definition`), formatted with two spaces.

The registry (`src/theme/registry`) loads every `*.json` here after the built-in themes: a new id is added, and the id of a built-in theme (`agrippa`, `dev-portal`, `epic-tracker`) is replaced. The Vite config reads the same folder, so the screenshot matrix lists them.

Only `storybook dev` can write here: the preset's server channel accepts an id matching `^[a-z][a-z0-9-]*$`, validates the definition with the schema and writes inside this folder only. A static build cannot save. Saving over a built-in theme asks first and names the apps that use it, because their page baselines change.

After a save nothing else is edited: the theme is in the selector, the contrast test (`src/theme/contrast.test.ts`) and the screenshot matrix. Create its baselines with `yarn test:visual:update --theme <id>` and commit `__screenshots__/<id>/`.
