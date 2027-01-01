# `src/theme/definition`

`ThemeDefinition`: a theme as JSON (design-system-1 D6). `{ id, name, extends?,
modes: { light, dark } }`, each mode `{ mui?, tokens? }`: MUI `ThemeOptions`
plus `tokens` for what MUI has no key for.

| Export                                                               | What                                                                                                              |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `ThemeDefinition`, `themeDefinitionSchema`                           | The type and its zod schema                                                                                       |
| `ThemeModeDefinition`, `themeModeDefinitionSchema`                   | One mode                                                                                                          |
| `ThemeTokens`, `themeTokensSchema`, `StatusTone`, `statusToneSchema` | `status` tones, `chart` colours, `surface` and `line` colours, `font` stacks, `size`s, `layout` (shell widths and bar height in px); extra named tokens allowed |
| `JsonValue`, `jsonValueSchema`                                       | What a definition may hold: no functions                                                                          |
| `parseThemeDefinition(input)`                                        | Validate and return typed; throws a `ZodError`                                                                    |

A definition survives `JSON.parse(JSON.stringify(d))`. Anything MUI builds with
a function (a `styleOverrides` callback) is applied by the builder (3.2), not
stored. Its stored form is a reference string that is exactly `{palette.primary.main}` or
`{spacing(2)}` in `components`: `createDesignTheme` resolves it against the built theme. Tests: `definition.test.ts`.
