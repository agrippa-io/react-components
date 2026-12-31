# Status atoms

`TonePill`, `StatusPill`, `CountBadge`, `CheckBadge`, `EnvironmentChip` and `SourceChip` (design-system-1 5.2). Colours come from `theme.tokens` (`status`, `environment`), never from a hex value; a tone the theme does not define falls back to its MUI palette intent, an unknown one to muted text.

- `TonePill` `{ tone, label, variant: tint | solid | outline, size: sm | md }`: replaces the tracker's pill (`sm`, tint) and the portal's `StatusChip` (`md`, solid or outline). Id `data-ui="tone-pill"`, `data-tone`.
- `StatusPill` `{ status, tones?, label?, domain? }`: a `TonePill` for a state. The state vocabularies and label maps (`RunStatePill`, `JobStatePill`, portal domains) are product knowledge and stay in the apps (`/tracker`, `/portal`). Carries `data-status`, `data-domain`.
- `CountBadge` `{ count, max = 99, showZero, tone }`. `data-ui="count-badge"`.
- `CheckBadge` `{ status: pass | partial | missing, label }`. `data-ui="check-badge"`, `data-status`.
- `EnvironmentChip` `{ kind, name }`: `theme.tokens.environment[kind]`. `data-ui="environment-chip"`, `data-kind`.
- `SourceChip` `{ origin: here | inherited | default, label, title }`. `data-ui="source-chip"`, `data-testid="setting-source"`, `data-origin`.

Story: `Atoms/Status`. Tests: `../status.test.tsx`.
