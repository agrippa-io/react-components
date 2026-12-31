# TabBar

A row of tabs. A tab can be disabled with a reason, shown as a tooltip and as `aria-description`. Controlled. Level: molecules. Story title: `Molecules/TabBar`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tabs` | `TabItem[]` | | `{ value, label, disabled?, disabledReason? }`. |
| `value` | `string` | | Selected tab. |
| `onChange` | `(value) => void` | | |
| `label` | `string` | `Tabs` | Accessible name. |
| `ui` | `string` | | Emitted as `data-ui`. |
