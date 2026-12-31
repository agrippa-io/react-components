# ListPageTemplate

A list page: header, filters, table. Level: templates, generic. Story title: `Templates/Generic/ListPageTemplate`. Slots only: the page owns its data and state.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `header` | `ReactNode` | | A `PageHeader`. |
| `filters` | `ReactNode` | | A `FilterBar`; left out when absent. |
| `children` | `ReactNode` | | The `DataTable` or a state. |
| `ui` | `string` | `'list-page-template'` | The `data-ui` id. |

Carries `data-ui="list-page-template"`; each slot has a `data-slot` attribute.
