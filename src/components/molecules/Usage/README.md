# Usage components

Tiles, bars and charts for usage metering (usage-metering-1 7.2, D11). They
take the shapes `node-service-usage` answers, so the portal's usage dashboard,
quotas page and applications view can pass the API data straight through.
Quantities are `number | string`: the service sends decimal strings.

| Component | Shows | Fed from |
|---|---|---|
| `QuotaBar` | How much of a limit this period has used. Green below the warning share, amber from it (default 80%), red from 100%. Shows `used of limit · percent`, and says whether a hard limit now refuses new use. With no limit, it shows `no limit`. | `GET /usage/v1/summary` → `meters[].quotas[]` (`used`, `limit`, `status`, `limitKind`) |
| `UsageDonut` | A small ring of the percent of a window used, with a centre label: green under 50%, blue 50 to 80%, amber 80 to 100%, red over. `role="img"` with an accessible label. | a percent, e.g. spent ÷ budget |
| `UsageTile` | One meter's usage this period: the value (compact, with the full figure on hover), a status chip, a `QuotaBar`, the limit's source and a caption. Has loading, error and clickable variants. With no limit, it shows the value alone. | the same summary line, or `month.used` for a meter with no quota |
| `UsageChart` | Usage over time, one stacked layer per group, as areas (default) or bars. Has a y axis in the meter's unit, UTC bucket labels per granularity, a legend with each group's total, and a tooltip per bucket. `other` series are grey. Shows a message when empty and a skeleton while loading. Built in plain SVG, so it adds no dependency. | `GET /usage/v1/series` → `series[]` (`key`, `other`, `points[]`), with `granularity` and `unit` |

## Importing

From the package root, or from the `usage` subpath. A browser app should use
the subpath: it depends on React and MUI only, while the root also carries the
MJML email renderer, which pulls Node-only modules (`mjml`, `html-minifier`)
into a browser bundle.

```tsx
import { QuotaBar, UsageChart, UsageTile } from '@agrippa-io/react-components/usage'

<UsageTile label="Input tokens" unit="tokens" value={q.used} limit={q.limit} status={q.status}
  limitKind={q.limitKind} source="Override" caption="This month" />

<QuotaBar label="CI runner (daily)" used={q.used} limit={q.limit} status={q.status} limitKind="soft" />

<UsageChart title="API requests by application" unit="requests" granularity={res.granularity}
  series={res.series.map((s) => ({ ...s, label: appName(s.key) }))} />
```

When `status` is left out, it is derived the same way the service derives it
(`usageStatus`): `exceeded` from 100%, `warning` from `warnAt`, and `unlimited`
when there is no limit. A zero limit counts as exceeded by any use.

## Helpers

`usage.utils.ts` exports `toQuantity`, `usageRatio`, `usageStatus`,
`formatQuantity` (`8.6M`, or `8,600,000` with `compact: false`), `formatPercent`
(rounded down to one decimal, like `percentUsed`), `withUnit` and
`DEFAULT_WARN_AT`. `UsageChart` also exports `formatUsageBucket`, `niceAxisMax`,
`seriesLabel` and the default palette `USAGE_CHART_COLORS`.

## Stories

The stories are under `Components / molecules / Usage`:

- **QuotaBar:** within the limit, near it, a hard limit reached, over a soft limit, no limit, a zero limit, and compact.
- **UsageDonut:** under 50%, 50 to 80%, 80 to 100%, over, large, custom centre, and no centre.
- **UsageTile:** within the limit, near it, over it, no quota, loading, failed, clickable, and a dashboard row.
- **UsageChart:** the total, by application, top users with `other`, hourly bars, monthly, empty, and loading.
