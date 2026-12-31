# DataTable

The portal's list table as a generic organism: toolbar (search plus a slot), sortable typed columns, row actions, loading, error and empty rows, optional selection with a bulk bar, and a pager. Generic over the row type; the parent owns the server-side state (search, sort, 1-based page) and passes data and callbacks. Level: organisms. Story title: `Organisms/Generic/DataTable`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns` | `DataTableColumn<T>[]` | | `{ key, header, render?, sortable?, align?, width? }`. |
| `rows`, `getRowId` | | | |
| `total`, `page`, `pageSize` | `number` | | `page` is 1-based. |
| `onPageChange`, `onPageSizeChange` | | | |
| `onSearchChange`, `search` | | | The search box shows when `onSearchChange` is set. |
| `sort`, `order`, `onSortChange` | | `asc` | Clicking the sorted column flips the order. |
| `rowActions`, `toolbar` | `ReactNode` | | |
| `loading`, `loadingRows` | | `3` | Skeleton rows. |
| `error`, `onRetry` | | | Inline error replaces the rows. |
| `emptyMessage`, `emptyDescription` | | `No results` | |
| `selectedIds`, `onToggleRow`, `onToggleAllRows`, `bulkActions` | | | Selection column when `selectedIds` is set. |
| `ui` | `string` | `data-table` | Root `data-ui`. |

Ids (the `dataTable` kit): `<ui>` (with `data-status` `ready`, `loading`, `error` or `empty`), `<ui>.row`, `<ui>.empty`, `<ui>.error`, `<ui>.loading`, `<ui>.search`, `<ui>.header.<column>` and `<ui>.cell.<row>.<column>`.
