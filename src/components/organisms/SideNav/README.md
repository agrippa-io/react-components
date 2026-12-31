# SideNav

The side navigation, driven by a nav model. Level: organisms. Story: `Organisms/SideNav`.

| Prop               | Notes                                                                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `sections`         | `{ key, title?, icon?, hidden?, defaultOpen?, links[] }`. No title: links render flat. A section with no visible link is left out. |
| link               | `{ key, label, icon?, href?, badge?, badgeTone?, hidden?, disabled?, onClick? }`.                                                  |
| `activeKey`        | The active link; its section opens by default.                                                                                     |
| `linkComponent`    | Router link, passed to each `NavLink`.                                                                                             |
| `width`            | px; default `theme.tokens.layout.sideNavWidth`, else 232 (tracker); the portal uses 280.                                           |
| `header`, `footer` | Slots.                                                                                                                             |

Role gates stay in the app: it builds the model and hides or disables what the user may not open.
