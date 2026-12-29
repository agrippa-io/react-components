# Field components

Form fields bound to `react-hook-form` through `Controller`. Render them inside
a `FormProvider` (or pass `control`) and give each a `name`.

| Component | What it is |
|---|---|
| `FieldText` | MUI `TextField` with string, number, integer, float, IPv4 and IPv6 validation |
| `FieldAutocomplete` | MUI `Autocomplete` as a form field |
| `FieldCreditCardNumber` | Card number with a mask and the card brand's logo (`credit-card-type`) |
| `FieldCreditCardExpiration` | `MM/YY` expiry with a mask, checked against the current month |

## Importing

From the package root:

```tsx
import { FieldText, FieldCreditCardNumber } from '@agrippa-io/react-components'
```

`credit-card-type` and `react-input-mask` are runtime dependencies the package
installs; the library build leaves them out of the bundle.

## Element ids (ui-contract-1)

Every Field takes `ui` (emitted as `data-ui`, unique within its panel, a literal) and
`sensitive` (emitted as `data-ui-sensitive`; `FieldCreditCardNumber` defaults to `true`).
`FieldSelect`, `FieldCheckbox` and `FieldDate` (a native date input) take the same props; `ui` lands on the MUI root for Select and Checkbox; Date puts it on the input.
Wrap a screen in `<Panel ui="area.name">` (atoms/Ui) and use `uiProps('id', { sensitive })` (add `custom: true` on a custom component that carries a ui id but is not a shared field: it renders `data-ui-custom`, and the bridge then reports only visible, enabled, focused and error text)
where MUI is used directly.

## Suggested values (ui-agent-assist-1, stage 09)

`FieldText`, `FieldDate`, `FieldCreditCardNumber` and `FieldCreditCardExpiration` put `data-ui` (and `data-ui-sensitive`) on the `<input>` itself, not the MUI root, so `ui.propose_value` can target it.

`FieldText` shows an agent's suggested value beside the field when the app has mounted a
`SuggestionBoxProvider` (from `@agrippa-io/react-components/ui`) and the field sits in a `Panel` and has a `ui` id.
Accept calls the field's own `onChange`, so the form's validators run; Dismiss leaves the field untouched. A field
marked `sensitive` never shows one.

```tsx
import { SuggestionBox } from '@agrippa-io/ui-bridge/suggestions'
import { SuggestionBoxProvider } from '@agrippa-io/react-components/ui'

<UiBridgeProvider commands={reducer}>
  <SuggestionBoxProvider box={SuggestionBox}>{app}</SuggestionBoxProvider>
</UiBridgeProvider>
```

The box is passed in, not imported, so this package takes no dependency on `@agrippa-io/ui-bridge`.
