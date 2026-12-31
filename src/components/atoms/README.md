# Atoms

One element each, no child components of their own.

- `Eyebrow`: small uppercase label above a heading.
- `AppLink`: a link rendered by the provider's link component (a plain anchor by default).
- `ExternalLink`: a new-tab link that shows anything but an absolute http(s) URL as text.
- `SvgLink`: a labelled link inside an `<svg>`, through the provider's link component.
- `InlineCode`: code inside text, in the theme's `tokens.font.mono`.
- `Money`: integer minor units formatted with `Intl` (`formatMoney`), with a placeholder for no value.

Colours and fonts come from the theme, never a hex value.
