# SimpleTable

A plain table for a short list: typed columns, an optional row click and an empty row. No toolbar, sort or pager; use `DataTable` for those. Level: organisms. Story title: `Organisms/Generic/SimpleTable`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `columns` | `SimpleTableColumn<T>[]` | | `{ key, header, render?, align?, width? }`. |
| `rows`, `getRowId` | | | |
| `onRowClick` | `(row) => void` | | Makes rows clickable. |
| `dense` | `boolean` | `false` | |
| `emptyMessage` | `string` | `Nothing here yet` | |
| `ui` | `string` | `simple-table` | Same id convention as `DataTable`, so the `dataTable` kit drives both. |
