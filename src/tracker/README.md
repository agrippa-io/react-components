# tracker

## Overview

The Epic Tracker's own panels and pages. This folder holds the **view models** (props types) of every tracker organism and molecule and a **fixture builder** for each, written from what each component reads today, not from the API schema (design-system-tracker-1 D3). The components move in from `react-epic-tracker` in later steps; the app maps its API types to these models in `src/analysis/viewModels`.

## Usage

```ts
import type { StepRefItem } from '@agrippa-io/react-components/tracker'
// stories and tests in the library: import { buildStepRef } from '../tracker/fixtures' (not published)

const step: StepRefItem = { key: '1.1', title: 'Step', status: 'done' }
```

- `types/common.ts`: models shared by several panels (`StatusKey`, `ToneKey`, `StepRefItem`, `StageRefItem`, `TallyModel`).
- `types/groupA.ts`: epics, stages, steps, estimates. `groupB.ts`: runs, CI and merge queues, graphs, proposals. `groupC.ts`: sessions, input requests, credentials, settings, user actions, navigation.
- `fixtures/*.ts`: one `build<Model>()` per model, deterministic (`fixtures/fixtures.ts` clock and ids).

Rules: no API or generated type, no import from an app; display-ready values where the component only displays, raw ISO times where it computes; controlled props and callbacks instead of store access.

Molecules (design-system-tracker-1 3.4, `src/tracker/molecules`, exported here): `AccountControls`, `EpicFilters`, `RunFilters`, `EpicPlayButton`, `EstimateControls`, `RunControls`, `SessionActions`, `SessionControls`, `SettingRow`. The setting-control rules (`settingControl`, `parseSettingInput`, `formatSettingValue`) and the session-action rules (`sessionActions`, `commandRefusal`) are exported with them.

## Molecules (slice 03)

The tracker's domain molecules live in `src/tracker/molecules` and are exported from `/tracker`: `StepRefList`, `StageRefList`, `StepUpDialog`, `CredentialDialog`, `EpicPriorityList` (with its arrangement functions) and `LiveSessionsMenu`. They take view models and callbacks, never a store or a router: links come as `href`s and render through the host's link component (`DesignSystemProvider`).

Organisms (design-system-tracker-1 4.7, `src/tracker/organisms`, exported here): `ContributionGraph`, `EstimateChart`, `EstimateSummary`, `PhasePlan`, `PlayAllButton`, `PlayAllDialog`, `WorkGraph`, `ProposalReport`, `ProposalCompare`, `ProposalDiffView`; see `organisms/README.md`.

Epic page organisms (4.1): `EpicList`, `StagesCard`, `SliceRow`, `SliceItemsTable`, `EpicUserActions`, `ActiveRuns`. The run helpers (`RUN_STATE_LABEL`, `jobSummary`, `runDuration`, `formatRunDuration`) are in `runs.ts`.
