# EmptyState

A consistent "nothing here yet" with an optional call to action. Level: molecules. Story: `Molecules/States`.

| Prop | Notes |
|---|---|
| `title`, `description`, `icon` | The text and a leading icon. |
| `action` | `{ label, onClick }`: an outlined button. |
| `dense` | Compact, for a table body or a panel. |

Carries `data-ui="empty-state"` (override with `ui`); `sx` and `className` pass through.
