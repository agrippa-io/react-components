# SavedViewsMenu

A menu of saved filter views to apply, save and delete. The host owns the list. Level: molecules. Story title: `Molecules/SavedViewsMenu`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `views` | `SavedView[]` | | `{ id, name }`. |
| `activeId` | `string` | | Marked as selected. |
| `onApply` | `(id) => void` | | |
| `onSave` | `() => void` | | Adds Save current view. |
| `onDelete` | `(id) => void` | | Adds a Delete action per view. |
| `ui` | `string` | | Emitted as `data-ui`. |
