# Tracker organisms

## Overview

The Epic Tracker's panels, moved in from `react-epic-tracker` (design-system-tracker-1 slice 04). Each takes a view model from `../types` and callbacks, and none reads a store, a router or an API type. Links are paths that render through the provider's `linkComponent`. Exported through the `/tracker` entry point.

Epic page (4.1): `EpicList` (with `summariseEpics`), `StagesCard` (with `placeFollowUps`), `SliceRow`, `SliceItemsTable`, `EpicUserActions` (with `USER_ACTIONS_ANCHOR`) and `ActiveRuns`. The run helpers they use (`jobSummary`, `runDuration`, `formatRunDuration`, `RUN_STATE_LABEL`) are in `../runs`.

## Usage

```tsx
import { ActiveRuns } from '@agrippa-io/react-components/tracker'

<ActiveRuns epicKey="demo-1" runs={runs} now={new Date().toISOString()} />
```

`ActiveRuns` takes `now` as an ISO string, so it renders the same in a test and a screenshot. `EpicUserActions` takes display-ready titles and readiness labels: the container strips the `(user)` prefix and decides "Waiting on 2.1".

## Stories

`epic.story.tsx` shows each panel and its states (empty, loading, failed) in the `epic-tracker` theme; they carry the global `visual` tag.
