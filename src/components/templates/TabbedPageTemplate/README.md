# TabbedPageTemplate

A page with tabs: header, tab bar, open tab body (controlled). Level: templates, generic. Story title: `Templates/Generic/TabbedPageTemplate`. Slots only: the page owns its data and state.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `header` | `ReactNode` | | A `PageHeader`. |
| `tabs`, `value`, `onChange` | | | Passed to `TabBar`. |
| `tabsLabel` | `string` | `'Tabs'` | Accessible name of the tab list. |
| `children` | `ReactNode` | | Body of the open tab. |
| `ui` | `string` | `'tabbed-page-template'` | The `data-ui` id. |

Carries `data-ui="tabbed-page-template"`; each slot has a `data-slot` attribute.
