# UserMenu

The avatar button and its dropdown. Level: molecules. Story: `Molecules/Navigation`.

| Prop | Notes |
|---|---|
| `user` | `{ displayName, avatarUrl }` for the avatar. |
| `items` | `{ key, label, icon?, onSelect, dividerBefore? }`: data, so the app supplies navigation and sign out. |
| `aria-label` | The button's label; default `account menu`. |

The menu closes before `onSelect` runs. Carries `data-ui="user-menu"` on the button (override with `ui`).
