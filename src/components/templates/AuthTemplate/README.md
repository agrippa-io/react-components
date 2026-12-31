# AuthTemplate

A centred card for sign-in, sign-up and recovery: logo, title, subtitle, the form as children, a footer and a toast slot. Level: templates. Story title: `Templates/Generic/AuthTemplate`. Carries `data-ui="auth-template"`.

| Prop                | Type        | Default | Notes                 |
| ------------------- | ----------- | ------- | --------------------- |
| `logo`              | `ReactNode` |         | Above the card.       |
| `title`, `subtitle` | `ReactNode` |         | In the card.          |
| `children`          | `ReactNode` |         | The form.             |
| `footer`            | `ReactNode` |         | Below the card.       |
| `toasts`            | `ReactNode` |         | Toast slot.           |
| `maxWidth`          | `number`    | `420`   | Card max width in px. |
| `ui`, `sx`          |             |         | Passed through.       |
