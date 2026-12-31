# ThemeModeToggle

Light / dark / system switch. Controlled: the app keeps the mode in its own store. Level: molecules. Story title: `Molecules/ThemeModeToggle`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `mode` | `'light' \| 'dark' \| 'system'` | | Current mode. |
| `onChange` | `(mode) => void` | | Called when another mode is picked. |
| `modes` | `ThemeModeValue[]` | all three | Offered modes. |
| `ui` | `string` | | Emitted as `data-ui`. |
