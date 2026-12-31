# NavSection

A collapsible group of `NavLink`s (accordion). Level: molecules. Story: `Molecules/Navigation`.

| Prop | Notes |
|---|---|
| `title`, `icon` | The header. |
| `defaultOpen` | Initial state when uncontrolled. |
| `open`, `onOpenChange` | Controlled state. |
| `children` | The links; unmounted while closed. |

The header has `aria-expanded`. Carries `data-ui="nav-section"` (override with `ui`).
