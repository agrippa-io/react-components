# ConfirmDialog

A yes-or-no dialog with an optional typed confirmation. Level: molecules. Story title: `Molecules/ConfirmDialog`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open`, `title`, `description` | | | The question. |
| `confirmLabel`, `cancelLabel`, `confirmColor` | | `Delete`, `Cancel`, `error` | |
| `confirmationText` | `string` | | Text to type before confirm is enabled. |
| `loading` | `boolean` | `false` | Locks buttons and Escape. |
| `onConfirm`, `onClose` | | | |
| `ui` | `string` | `'confirm-dialog'` | Root `data-ui`; parts are `<ui>.title`, `<ui>.message`, `.typed`, `.confirm`, `.cancel`. |

Presentational: it holds no form or request state; the app passes `busy`/`loading` and `error`.
