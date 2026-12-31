# ErrorBoundary and ErrorFallback

`ErrorBoundary` catches render errors below it and shows `ErrorFallback` instead of a blank page. Level: organisms. Story: `Organisms/Generic/ErrorBoundary`.

| Prop | Notes |
| --- | --- |
| `fallback` | `(error, reset) => ReactNode`; replaces the default fallback. |
| `onError` | `(error, info)`, for reporting; the app decides where it goes. |
| `resetKeys` | The boundary resets when any value changes (a route, an id). |
| `showDetails` | Default fallback shows the message and stack. |

`ErrorFallback` props: `error`, `title`, `message`, `onReset` (shows Retry), `showDetails`, `actions`, `dense`. Ids: `data-ui="error-fallback"`, `data-testid="error-fallback-details"`.
