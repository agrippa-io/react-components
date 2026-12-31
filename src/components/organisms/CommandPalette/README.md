# CommandPalette

A searchable list of commands in a dialog. Level: organisms. Story: `Organisms/Generic/CommandPalette`.

| Prop | Notes |
| --- | --- |
| `open`, `onClose` | Controlled. The app binds the shortcut (Cmd/Ctrl+K) and toggles `open`. |
| `commands` | `{ key, label, group?, hint?, icon?, keywords?, disabled?, hidden? }`. Role gates stay in the app: pass `disabled` or `hidden`. |
| `onSelect` | Called with the chosen command, then `onClose`. The palette never navigates. |
| `placeholder`, `emptyText` | Text, English defaults. |

Typing filters on every word (label, group, keywords); arrow keys move over runnable commands and wrap; Enter runs. Ids: `data-ui="command-palette"`, `data-testid="command-<key>"`.
