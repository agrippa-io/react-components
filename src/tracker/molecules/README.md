# Tracker molecules

The Epic Tracker's own molecules, moved in from `react-epic-tracker` (design-system-tracker-1 slice 03). Each takes a view model from `src/tracker/types` and callbacks; none reads a store, a router or an API type. Exported through the `/tracker` entry point.

Controls (3.4): `AccountControls`, `EpicFilters`, `RunFilters`, `EpicPlayButton`, `EstimateControls`, `RunControls`, `SessionActions`, `SessionControls`, `SettingRow`.

## Overview

The Epic Tracker's domain cards: `EpicCard`, `PhaseCard`, `ProposalCard` (with `ProposalProgressBar`), `RecommendationCard` and `TimeSavedCard`. Each takes a view model from `../types` and nothing else: links go through the provider's `linkComponent` (`to` is a path such as `/epics/<key>`), colours come from `theme.tokens`, and the label and tone maps and formatters they need are in `../labels` and `../format`.

`LibraryCard` and `LadderRung` have no component in the app (the ladder was removed in D8), so there is nothing to move.

## Usage

```tsx
import { EpicCard } from '@agrippa-io/react-components/tracker'

;<EpicCard
  epic={{
    key: 'demo',
    title: 'Demo',
    status: 'in_progress',
    updatedAt: '2026-11-21T10:00:00Z',
    slices: { total: 4, done: 1 },
  }}
/>
```

## Stories

`cards.story.tsx`, `controls.story.tsx` and `dialogs.story.tsx` show every molecule above in the `epic-tracker` theme (`globals: { theme: 'epic-tracker' }`), built from the `../fixtures` builders. They carry the global `visual` tag, so `yarn test:visual` captures each per theme and mode; refresh the baselines with `yarn test:visual:update` (needs Docker).

## Kits

The app's e2e tests (`react-epic-tracker/e2e`) use only `@agrippa-io/ui-test` itself, with no field kit of their own, so no kit moves to `/kits` in this step.
