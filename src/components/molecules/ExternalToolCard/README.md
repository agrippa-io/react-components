# ExternalToolCard

A link-out card to a tool that runs on the developer's machine. Renders nothing without a `url`. Level: molecules. Story title: `Molecules/ExternalToolCard`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | `string` | | Heading and button label. |
| `url` | `string` | | Opened in a new tab; unset hides the card. |
| `description` | `string` | | |
| `note` | `string` | `'Opens a local tool'` | |

Carries `data-testid="external-tool-card"` (kept from the portal) and the Card's `data-ui="card"`.
