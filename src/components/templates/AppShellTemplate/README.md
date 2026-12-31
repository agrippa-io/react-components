# AppShellTemplate

The app shell: a top bar over a side nav and the main column, with a toast slot. The side nav is permanent from `md` up and opens in a drawer below it. Serves the tracker's `AppLayout` (232 px nav, 64 px bar) and the portal's (280 px, 65 px). Level: templates. Story title: `Templates/Generic/AppShellTemplate`. Carries `data-ui="app-shell"`.

Widths come from the theme (`tokens.layout.sideNavWidth`, `topBarHeight`, set in `dev-portal` and `epic-tracker`) or props. It has slots, layout options and callbacks only: no data to fetch, no route to read.

| Prop                           | Type                        | Default             | Notes                                                     |
| ------------------------------ | --------------------------- | ------------------- | --------------------------------------------------------- |
| `topBar`                       | `ReactNode`                 |                     | A `TopBar`.                                               |
| `renderTopBar`                 | `(menuButton) => ReactNode` |                     | Gets the menu button (below `md`) for `TopBar` `leading`. |
| `sideNav`                      | `ReactNode`                 |                     | A `SideNav`; left out, the shell has no sidebar (auth).   |
| `children`                     | `ReactNode`                 |                     | Page content.                                             |
| `toasts`                       | `ReactNode`                 |                     | Toast slot.                                               |
| `mainTopSlot`                  | `ReactNode`                 |                     | Above the main padding, e.g. a progress bar.              |
| `sideNavWidth`, `topBarHeight` | `number`                    | theme               | Override the tokens.                                      |
| `menuLabel`                    | `string`                    | `'Open navigation'` | Label of the menu button.                                 |
| `ui`, `sx`                     |                             |                     | Passed through.                                           |
