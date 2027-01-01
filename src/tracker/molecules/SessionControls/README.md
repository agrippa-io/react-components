# SessionControls

The header's running-sessions chip and the pause-all switch. The runs menu is the host's: pass it as `renderMenu` (the app passes `LiveSessionsMenu`). Carries `data-testid="running-sessions"`. Level: molecules, tracker. Story title: `Molecules/SessionControls`.

Props: `counts`, `capped`, `paused`, `pending`, `error`, `onDismissError`, `onPausedChange`, `renderMenu`, `onMenuClose`, `pauseDeniedReason`. Type: `SessionControlsProps` in `src/tracker/types`.
