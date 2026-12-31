# Themes

A theme is a JSON-safe `ThemeDefinition` (design-system-1, D6). The registry holds every theme by id; an app, Storybook and the tests read it. The pieces are in `src/theme/`: `definition` (the format), `create` (definition to MUI theme), `registry`, `provider` and the built-in themes `agrippa`, `epic-tracker` and `dev-portal`.

## The definition format

```ts
{
  id: 'my-app',            // unique; the registry key and the Storybook menu value
  name: 'My app',          // the label in the menu
  extends: 'agrippa',      // optional: another registered id; its modes sit under this one
  modes: {
    light: { mui: { /* MUI ThemeOptions */ }, tokens: { /* design tokens */ } },
    dark:  { mui: { /* … */ },                 tokens: { /* … */ } },
  },
}
```

- `mui` is a MUI `ThemeOptions` object: palette, typography, shape, `components` overrides. Only plain values: a definition must survive `JSON.parse(JSON.stringify(d))`, so no functions. A `styleOverrides` callback is applied by the builder, not stored.
- `tokens` holds what MUI has no key for: `status` tones (`main`, `background`, `border`), `chart` colours, `surface` and `line` colours, `font` stacks, `size`s and `layout` widths in px. Extra named groups are allowed (the dev portal adds `environment`, `health`, `deployment`). They are read as `theme.tokens` (alias `theme.report`).
- Both modes are needed. `extends` merges deeply (objects key by key, arrays and scalars replaced); a cycle or an unknown id throws.
- `parseThemeDefinition(input)` validates against the zod schema and throws a `ZodError` naming the bad field.

Reference: [`src/theme/definition/README.md`](../src/theme/definition/README.md).

## Adding a theme

1. Make `src/theme/<name>/<name>.ts` that exports a `ThemeDefinition` built with `parseThemeDefinition`. Start from `dev-portal` (extends `agrippa`, tokens only) when the brand shares the base palette.
2. Add `index.ts`, a `README.md` and `<name>.test.ts` (the definition parses, both modes build, text on its surfaces passes AA as in `src/theme/contrast.test.ts`).
3. Export it from `src/theme/index.ts` and add it to `builtInThemes` in `src/theme/registry/registry.ts`.
4. Run `yarn start`. The Theme menu reads the registry, so the theme appears with no other change, as do the pages under **Themes** and the **All themes** grid. Check each story in light and dark.
5. Run `yarn test:visual` and commit the new baselines; there is one screenshot per theme and mode.

An app with a theme of its own does not need to be added here: it calls `registerTheme(definition)` once at start-up and renders `<DesignThemeProvider theme="my-app" mode="system">`. `getDesignTheme(id, mode)` returns the built MUI theme (cached). A component reads colours from `useTheme()` and `theme.tokens`, never from a literal.
