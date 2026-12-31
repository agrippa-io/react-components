# SectionPanel

The visual panel frame. Replaces the tracker's `SectionPanel` and the portal's `DashboardPanel` with `PanelHeader`. Level: molecules. Story title: `Molecules/SectionPanel`. (`Panel` stays the UI-contract marker.)

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `'section' \| 'dashboard'` | `'section'` | `section`: tracker panel, heading and aside. `dashboard`: portal outlined full-height panel. |
| `title` | `string` | | Heading; optional in `dashboard`, which then shows only its content. |
| `subtitle` | `string` | | `dashboard` only. |
| `aside` | `ReactNode` | | Right of the header: summary (`section`) or actions (`dashboard`). |
| `sx`, `className` | | | Passed through. |

Carries `data-ui="section-panel"`.
