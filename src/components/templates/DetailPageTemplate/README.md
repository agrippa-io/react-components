# DetailPageTemplate

A detail page: header, full-width slot, 2:1 grid, full-width slot. Level: templates, generic. Story title: `Templates/Generic/DetailPageTemplate`. Slots only: the page owns its data and state.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `header` | `ReactNode` | | A `PageHeader`. |
| `top`, `bottom` | `ReactNode` | | Full-width slots, optional. |
| `main` | `ReactNode` | | Wide column (2 of 3). |
| `aside` | `ReactNode` | | Narrow column (1 of 3); under `main` below `md`. Without it `main` is full width. |
| `ui` | `string` | `'detail-page-template'` | The `data-ui` id. |

Carries `data-ui="detail-page-template"`; each slot has a `data-slot` attribute.
