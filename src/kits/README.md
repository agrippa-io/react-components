# kits

Test kits for the field components of react-components, published as
`@agrippa-io/react-components/kits`. A kit is a set of named **actions** and
**checks** over element ids; a test binds one to an open panel with `useKit`
from `@agrippa-io/ui-test` and never writes a selector.

```ts
import { useKit } from '@agrippa-io/ui-test/kit'
import { textKit, selectKit } from '@agrippa-io/react-components/kits'

const panel = await openPanel(page, 'account.profile')
const text = useKit(textKit, panel)
await text.actions.fillAndBlur('email', 'ada@example.com')
await text.checks.hasError('email', 'Enter a valid email')
```

| Kit                | Component                            | Actions                                                        | Checks                                                                        |
| ------------------ | ------------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `textKit`          | `FieldText`                          | `fill`, `clear`, `blur`, `fillAndBlur`                         | `hasValue`, `isEmpty` + common                                                |
| `selectKit`        | native select                        | `choose`                                                       | `hasValue`, `hasOptions`, `offersOptions` + common                            |
| `checkboxKit`      | checkbox, switch                     | `check`, `uncheck`, `set`                                      | `isChecked`, `isUnchecked` + common                                           |
| `dateKit`          | `type="date"` input                  | `setDate`, `clear`                                             | `hasDate`, `hasValue`, `isEmpty` + common                                     |
| `autocompleteKit`  | `FieldAutocomplete`                  | `type`, `open`, `pickIndex`, `typeAndPick`, `dismiss`, `clear` | `hasValue`, `hasSuggestions`, `offersSuggestion`, `hasNoSuggestions` + common |
| `paymentKit`       | card form (`FieldCreditCard*`)       | `fillCard`, `clearCard`                                        | `hasCardNumber`, `cardIsValid` + common                                       |
| `addressKit`       | address block                        | `fillAddress`, `chooseCountry`                                 | `hasAddress`, `isComplete` + common                                           |
| `dataTableKit`     | data table                           | `sortBy`, `openCell`, `search`                                        | `isVisible`, `hasRowCount`, `isEmpty`, `isLoading`, `hasCell`                           |
| `confirmDialogKit` | confirm dialog                       | `confirm`, `cancel`, `dismiss`                                 | `isOpen`, `isClosed`, `hasTitle`, `hasMessage`, `confirmIsEnabled`            |
| `pillKit`          | `TonePill`, `StatusPill`             | none                                                           | `isVisible`, `hasLabel`                                                       |
| `linkKit`          | `AppLink`, `ExternalLink`, `SvgLink` | `click`                                                        | `isVisible`, `hasText`                                                        |
| `badgeKit`         | `CountBadge`                         | none                                                           | `isVisible`, `isAbsent`, `hasCount`                                           |

Composite kits span several elements. The payment and address kits take an ids
object (`{ number, expiry, cvc?, name? }`, `{ street, city, postalCode, country, ... }`)
so they fit any layout. The table and dialog kits take the root id and derive
part ids by convention: `<id>.row`, `<id>.empty`, `<id>.header.<col>`,
`<id>.cell.<row>.<col>`; `<id>.title`, `<id>.message`, `<id>.confirm`, `<id>.cancel`.
The component's owner gives its elements those ids.

Common checks: `isVisible`, `isEnabled`, `isDisabled`, `hasNoError`, `hasError(id, message?)`.
A failing check throws `<kit>.<check>("<id>"): <what differed>`, which is what the
reporter records on the step.

## How it is built

Kits are plain `{ name, uses, actions, checks }` objects made by `fieldKit`, the
same shape as ui-test's `defineKit`, typed against a structural `KitNode`
(every method exists on ui-test's `Node`). So react-components has no
install-time dependency on the test library, and the kits compose with
`useKit`. Each kit's self-tests run against `fakePanel` (`testing.ts`, in-memory
fields, no browser); running a kit against a story is `ui-test-kits-1` 3.3.
