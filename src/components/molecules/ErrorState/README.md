# ErrorState

A failed-to-load alert with an optional Retry. Level: molecules. Story: `Molecules/States`.

| Prop | Notes |
|---|---|
| `title`, `message` | Default to a generic failure text. |
| `onRetry` | Shows the Retry button when set. |
| `dense` | Compact. |

Carries `data-ui="error-state"` (override with `ui`); `sx` and `className` pass through.
