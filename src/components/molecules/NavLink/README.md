# NavLink

One navigation entry: icon, label, active state. Router-agnostic. Level: molecules. Story: `Molecules/Navigation`.

| Prop | Notes |
|---|---|
| `label`, `icon` | The text and a leading icon. |
| `href` | The target; a plain anchor by default. |
| `component` | A router link component; `href` is passed to it as `to`. |
| `active` | Selected style and `aria-current="page"`. |
| `disabled`, `nested`, `onClick` | Disabled, indented one level, click handler. |

Carries `data-ui="nav-link"` (override with `ui`); `sx` passes through.
