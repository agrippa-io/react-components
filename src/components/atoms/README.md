# Atoms

One element each, no child components of their own.

- `Eyebrow`: small uppercase label above a heading.
- `AppLink`: a link rendered by the provider's link component (a plain anchor by default).
- `ExternalLink`: a new-tab link that shows anything but an absolute http(s) URL as text.
- `SvgLink`: a labelled link inside an `<svg>`, through the provider's link component.
- `InlineCode`: code inside text, in the theme's `tokens.font.mono`.
- `Money`: integer minor units formatted with `Intl` (`formatMoney`), with a placeholder for no value.

Colours and fonts come from the theme, never a hex value.

## Ids and kits

Each atom takes `ui` (`data-ui`, through `uiProps`). The atoms that carried an id keep it as the default (`tone-pill`, `count-badge`, `check-badge`, `environment-chip`, `source-chip`, `inline-alert`, `live-dot`, `spinner`, `progress-bar`, `main-content-progress-bar`, `key-value`); the text, link, `Money`, `DeniedNote` and `UserAvatar` atoms emit an id only when given one, because an id must be unique in its panel. Icons spread their props, so pass `{...uiProps('id')}`. Kits for the pill, link and badge are `pillKit`, `linkKit` and `badgeKit` in `@agrippa-io/react-components/kits`.

`Atoms/All` (`All.story.tsx`) shows every atom once; the theme pages use it.
