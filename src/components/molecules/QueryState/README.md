# QueryState

Loading, error, forbidden, empty or content from a status and an error passed as props, not a query. Level: molecules. Story: `Molecules/States`.

| Prop | Notes |
|---|---|
| `status` | `pending`, `error` or `success`. |
| `error` | An error with `status`, `statusCode` or `response.status` of 403 renders `ForbiddenState`; any other renders `ErrorState` with its message. |
| `empty`, `emptyProps` | On success, show `EmptyState` instead of the children. |
| `requirement`, `onRetry`, `dense` | Passed to the forbidden and error states. |

Carries `data-ui="query-state"` (override with `ui`); `sx` and `className` pass through.
