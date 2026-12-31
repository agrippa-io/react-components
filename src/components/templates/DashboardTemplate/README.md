# DashboardTemplate

A dashboard: header and a panel grid. Level: templates, generic. Story title: `Templates/Generic/DashboardTemplate`. Slots only: the page owns its data and state.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `header` | `ReactNode` | | A `PageHeader`. |
| `children` | `ReactNode` | | Panels, one grid cell each. |
| `columns` | `1 \| 2 \| 3 \| 4` | `3` | Columns from `md`; two from `sm`; one below. |
| `ui` | `string` | `'dashboard-template'` | The `data-ui` id. |

Carries `data-ui="dashboard-template"`; each slot has a `data-slot` attribute.
