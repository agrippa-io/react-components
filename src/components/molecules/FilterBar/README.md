# FilterBar

A row of filters described as data (text field, or select when `options` is set), chips for active values and a Clear button. Controlled. Level: molecules. Story title: `Molecules/FilterBar`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `filters` | `FilterDefinition[]` | | `{ key, label, options?, placeholder? }`. |
| `values` | `Record<string, string>` | | Current values by key. |
| `onChange` | `(key, value) => void` | | |
| `onClear` | `() => void` | | Shows Clear while any value is set. |
| `ui` | `string` | | Emitted as `data-ui`. |
