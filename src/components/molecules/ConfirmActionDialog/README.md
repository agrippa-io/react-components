# ConfirmActionDialog

Confirmation for an operational action: states its effect, optionally a typed value, busy and error. Level: molecules. Story title: `Molecules/ConfirmActionDialog`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open`, `title`, `effect`, `confirmLabel`, `confirmColor` | | | `effect` is the dialog description. |
| `typedConfirmation` | `{ value, name? }` | | Confirm stays disabled until typed exactly. |
| `loading`, `error` | | | Busy state and the last failure. |
| `onConfirm`, `onClose` | | | |
| `ui` | `string` | `'confirm-action-dialog'` | Root `data-ui`; parts are `<ui>.title`, `<ui>.message`, `.typed`, `.error`, `.confirm`, `.cancel`. |

Presentational: it holds no form or request state; the app passes `busy`/`loading` and `error`.
