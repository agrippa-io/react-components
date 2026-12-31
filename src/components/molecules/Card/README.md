# Card

A bordered card with an optional title and description, a body and a footer of actions. Level: molecules. Story title: `Molecules/Card`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title`, `description` | `string` | | Heading and muted text. |
| `children` | `ReactNode` | | The body. |
| `actions` | `ReactNode` | | Footer slot. |
| `variant` | `'outlined' \| 'elevation'` | `'outlined'` | |
| `testId` | `string` | | Emitted as `data-testid`. |
| `sx`, `className` | | | Passed through. |

Carries `data-ui="card"`.
