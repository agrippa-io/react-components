# `src/theme/dev-portal`

The dev portal's theme as a `ThemeDefinition` (design-system-1 3.5): it
`extends: 'agrippa'` and sets no MUI options. The portal's hard-coded colours
become named tokens with the same values, the same in light and dark:
`environment` (chip text, fill, border), `health`, `deployment`, `chart`,
`series`, `code`, `diagram` and `cloud`.

```ts
const theme = createDesignTheme(devPortal, 'dark', { resolve })
theme.tokens.environment.prod // { main, background, border }
```

The portal reads them once it moves to the registry (3.6); until then its
components keep their literals.
