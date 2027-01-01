# SessionActions

A session's interrupt, pause, resume, stop and restart, enabled by its state (`sessionActions`, `commandRefusal`). Stop and restart ask first with an optional reason. Level: molecules, tracker. Story title: `Molecules/SessionActions`.

Props: `state`, `pending`, `onAction(kind, reason?)`, `deniedReason`. Type: `SessionActionsProps` in `src/tracker/types`.
