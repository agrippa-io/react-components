# FormDrawer

The frame of a side drawer with a form: title, scrolling body slot, actions, busy and error. Level: molecules. Story title: `Molecules/FormDrawer`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open`, `title`, `children` | | | Children are the fields, inside a `<form>`. |
| `submitLabel`, `cancelLabel` | `string` | `Save`, `Cancel` | |
| `busy`, `error`, `submitDisabled` | | | |
| `width`, `anchor` | | `420`, `right` | |
| `onSubmit`, `onClose` | | | |
| `ui` | `string` | `'form-drawer'` | Root `data-ui`; parts are `<ui>.title`, `<ui>.body`, `.error`, `.submit`, `.cancel`. |

Presentational: it holds no form or request state; the app passes `busy`/`loading` and `error`.
