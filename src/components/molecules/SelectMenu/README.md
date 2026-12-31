# SelectMenu

A compact select over options given as data, for the organisation and environment selects. Controlled. Level: molecules. Story title: `Molecules/SelectMenu`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | Label and accessible name. |
| `options` | `SelectMenuOption[]` | | `{ value, label, disabled? }`. |
| `value` | `string` | | |
| `onChange` | `(value) => void` | | |
| `emptyText` | `string` | `No options` | |
| `disabled` | `boolean` | | |
| `ui` | `string` | | Emitted as `data-ui`. |
