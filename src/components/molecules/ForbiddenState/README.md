# ForbiddenState

The caller is signed in but their role does not allow this screen. Level: molecules. Story: `Molecules/States`.

| Prop | Notes |
|---|---|
| `title` | Default "You don’t have access to this page". |
| `requirement` | Who may open it, in words ("a platform admin"). |
| `dense` | Compact. |

Carries `data-ui="forbidden-state"` (override with `ui`); `sx` and `className` pass through.
