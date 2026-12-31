# TopBar

The top bar: a title or logo, an actions slot, a theme mode toggle and a user menu. Serves the portal's `Navbar` and the tracker's header. Level: organisms. Story title: `Organisms/Generic/TopBar`. Carries `data-ui="top-bar"`.

| Prop                    | Type                              | Default    | Notes                                   |
| ----------------------- | --------------------------------- | ---------- | --------------------------------------- |
| `title`                 | `ReactNode`                       |            | Text brand; ignored when `logo` is set. |
| `logo`                  | `ReactNode`                       |            | Brand element.                          |
| `leading`               | `ReactNode`                       |            | Before the brand, e.g. a drawer button. |
| `actions`               | `ReactNode`                       |            | Slot before the toggle and menu.        |
| `mode`, `onModeChange`  | `ThemeModeValue`, callback        | `'system'` | Toggle shows only with `onModeChange`.  |
| `user`, `userMenuItems` |                                   |            | Menu shows only with `userMenuItems`.   |
| `position`              | `'fixed' \| 'static' \| 'sticky'` | `'static'` |                                         |
| `ui`, `sx`, `className` |                                   |            | Passed through.                         |
