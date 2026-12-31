# FormDialog

The frame of a dialog with a form: title, body slot, actions, busy and error. Level: molecules. Story title: `Molecules/FormDialog`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open`, `title`, `children` | | | Children are the fields, inside a `<form>`. |
| `submitLabel`, `cancelLabel` | `string` | `Save`, `Cancel` | |
| `busy`, `error`, `submitDisabled` | | | |
| `maxWidth` | | `sm` | |
| `onSubmit`, `onClose` | | | |
| `ui` | `string` | `'form-dialog'` | Root `data-ui`; parts are `<ui>.title`, `<ui>.body`, `.error`, `.submit`, `.cancel`. |

Presentational: it holds no form or request state; the app passes `busy`/`loading` and `error`.
