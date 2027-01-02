# Tracker organisms

The Epic Tracker's panels, moved in from `react-epic-tracker` (design-system-tracker-1 slice 04). Each takes a view model from `../types` and callbacks; none reads a store, a router, a query or an API type. Exported through the `/tracker` entry point.

## Overview

Session (4.4): `SessionHeader`, `SessionsPanel` (the epic → stage → step tree), `SessionTranscript` with `ToolCallItem`, `SessionComposer`, `SessionCredentialsPanel` and `SessionTerminalFrame`.

Dashboard and proposals (4.7):

| Organism                              | What it shows                                                                 | Data in                                                       | Out                                                       |
| ------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------- |
| `ContributionGraph`                   | GitHub-style graph of delivered work, with the breakdown by kind              | `range`, `days`, `limitDays`, `today` (`YYYY-MM-DD` or ISO)   | `onRangeChange`                                           |
| `EstimateChart`                       | Estimated against actual time as two step lines, stage markers and a table    | `stages`, `now` (ISO), `paceMinutes`, `paceName`              | none                                                      |
| `EstimateSummary`                     | Open epics, open steps, time to complete, the pace picker                     | `summary`, `assumptions`, `controls`                          | the controls' callbacks                                   |
| `PhasePlan`                           | The recommended order of open epics, with the weights                         | `plan`                                                        | none                                                      |
| `PlayAllButton`, `PlayAllDialog`      | Tick the epics autopilot may pick up                                          | `rows`, flags                                                 | `onToggle`, `onRecommendedChange`, `onConfirm`, `onClose` |
| `WorkGraph`                           | Stages and dependencies left to right, with activity and figures on each card | `graph`, `activity`, `hrefs`, `reorder`                       | `onReorder(layout)`                                       |
| `ProposalReport`                      | Scores, recommendations by priority, the audit matrix by repo                 | `report`                                                      | none                                                      |
| `ProposalCompare`, `ProposalDiffView` | "Compare with": pick another proposal and read what changed                   | `current`, `proposals`, `otherId`, `diff`, `loading`, `error` | `onOtherChange(id)`                                       |

Epic page (4.1): `EpicList` (with `summariseEpics`), `StagesCard` (with `placeFollowUps`), `SliceRow`, `SliceItemsTable`, `EpicUserActions` (with `USER_ACTIONS_ANCHOR`) and `ActiveRuns`. `ActiveRuns` takes `now` as an ISO string; `EpicUserActions` takes display-ready titles and readiness labels (the container strips the `(user)` prefix and decides "Waiting on 2.1"). The run helpers they use are in `../runs`.
Session panels (4.4): `SessionHeader`, `SessionsPanel` (the epic → stage → step tree), `SessionTranscript` with `ToolCallItem`, `SessionComposer`, `SessionCredentialsPanel`, and `SessionTerminalFrame`.

Links go through the provider's `linkComponent` (`to` is an href the app built). Colours come from `theme.tokens`. The app maps its API types to the view models (D3) and keeps the label and status logic that needs the API shape.

## Use cases

- A session page: `SessionHeader`, `SessionTranscript`, `SessionComposer` and the terminal.
- The sessions of an epic, stage or step: `SessionsPanel`.
- Which credential a session would get: `SessionCredentialsPanel`.

Settings and live (4.8):

| Organism           | What it shows                                                                                                      | Data in                                                                                     | Out                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ------------------------------- |
| `SettingsPanel`    | Every setting of one scope: the auto-merge card, then the groups by topic, and the stored rows the service skipped | `view`, `loading`, `loadError`, `pendingKey`, `error`, `deniedReason`, `globalSettingsHref` | `onSet`, `onUnset`              |
| `SettingsDrawer`   | The per-epic and per-slice settings in a drawer, with a link to the tracker-wide ones                              | `open`, `title`, `children`, `globalSettingsHref`                                           | `onClose`                       |
| `CredentialsPanel` | One owner's credentials (metadata only) with Connect / Replace / Remove                                            | `providers`, `credentials` (display-ready `connectionText`), `ownerText`                    | `onSave`, `onRemove` (promises) |
| `LiveIndicator`    | Whether the page receives live updates, and when the epic last changed                                             | `state`, `updatedAt`                                                                        | none                            |

`groupSettings`, `describeAutoMerge` and `AUTO_MERGE_KEYS` (from `SettingsPanel`) say how the rows are arranged and what auto-merge does at a scope.

Stage (4.2): `AttentionPanel`, `StagePlan`, `StageProgressPanel`, `StageRunsPanel`, `StageStepsTable`, `StageCommands`, `UserActionsPanel` (and `USER_ACTIONS_ANCHOR`). `StageRunsPanel` and `StageStepsTable` take `now` as an ISO time, else the provider's clock; `UserActionsPanel` shows the actions in the order given, and its `renderGuide` gets the row's `UserActionItem`. Pills pass `PILL_SX` (`molecules/shared`) so they keep the tracker's height.

## Usage

```tsx
import { WorkGraph } from '@agrippa-io/react-components/tracker'
;<WorkGraph
  graph={graph}
  hrefs={{ '01': '/stages/demo:01' }}
  onReorder={(layout) => save(layout)}
/>
```

- Links go through the provider's `linkComponent`, so the host's router navigates.
- Colours come from `theme.tokens` (`status`, `chart`, `line`, `surface`, `text.muted`, `accent`, `limit`, `font`), never a literal. The library's `epic-tracker` theme supplies them.
- The container fetches, maps API types to the view models and decides what to show. What the component needs to _draw_ its model stays with it: the contributions grid (`ContributionGraph/grid.ts`), the estimate series and axis scale (`EstimateChart/series.ts`, `scale.ts`) and the graph's layout, figures and stage arrangement rules (`WorkGraph/layout.ts`, `metrics.ts`, `reorder.ts`), because the prop types fix the raw model as the input.
- `orderComparison(current, other)` (from `ProposalCompare`) says which of two proposals is the baseline; the container uses it to ask for the right diff.
- `WorkGraph` keeps its pointer-drag reorder. It reports the new arrangement (`string[][]`, stages of node keys) through `onReorder` and shows the reason for a refused drop itself.

Step panels (4.3): `AcceptanceCriteriaList`, `StepChangesTable`, `StepLinksPanel`, `StepProgressPanel`, `StepTestsTable`, `StepTimeline`, `GuideRunner` and `WalkthroughBar`.

```tsx
import { StepChangesTable } from '@agrippa-io/react-components/tracker'

<StepChangesTable changes={[{ file: 'src/a.ts', symbol: 'a', status: 'done', description: 'Adds `a`.' }]} />
```

- `showStep` on `StepChangesTable` and `StepTestsTable` adds the Step column of the stage page; a row without `step` reads "stage".
- `StepLinksPanel` shows a `ciRun` (`{ number, href }`) on a PR row; the app decides which run belongs to the PR's head commit.
- `GuideRunner` owns the form values and checks them like the service does (D14: `handBackErrors`, `secretShape`, also exported) before `onHandBack`. `inline` puts content at the top of a section by id. It reads only when the step is closed or `deniedReason` is set.
- `WalkthroughBar` takes the running session's `href` and the denial's `sessionHref`.
- `StepProgressPanel` keeps its own headline figure and tally bar instead of the library's `ProgressFigure` (the tracker sets the value in the condensed face), and `GuideRunner` its own accordion trigger (`shared/ExpandTrigger`), so the page does not move.

## Stories

`dashboard.story.tsx`, `proposals.story.tsx` and `settings.story.tsx` show each organism and its states in the `epic-tracker` theme. They are tagged `!visual` until their screenshot baselines are captured (`yarn test:visual:update`, needs Docker).

`epic.story.tsx` (4.1) shows each epic-page panel and its states (empty, loading, failed); those carry the global `visual` tag.

## Session panels (4.4)

```tsx
import { SessionTranscript, SessionTerminalFrame } from '@agrippa-io/react-components/tracker'

<SessionTranscript entries={entries} renderMarkdown={(text) => <MyMarkdown text={text} />} />
<SessionTerminalFrame {...frame} surface={<XtermHost />} />
```

- `SessionTranscript` draws markdown with the library's `MarkdownView` unless `renderMarkdown` is given.
- `SessionHeader` takes a `liveIndicator` slot until the live indicator moves to the library (4.8).
- `SessionTerminalFrame` is the terminal's frame (D6): mode tabs, toolbar, status, notice and the step-up dialog. The app mounts xterm, the WebSocket relay and step-up into `surface`; the library has no xterm dependency.
- `session.story.tsx` shows each session panel under `Organisms/Tracker/Session`, tagged `!visual` until its screenshot baselines are captured.

## Runs and queues (4.6)

`RunsTable`, `RunGraph` (SVG edges measured with a `ResizeObserver`), `RunShellList`, `JobDetail`, `CiQueuePanel`, `MergeQueuePanel` and `MergeEdgesSection` (the step page's "Merge order"; the graph drawing comes in as `graph`). Links go through the provider's `linkComponent` (`/runs/<id>?job=<job>` carries a query the host's link must turn into search). Label maps (`RUN_STATE_LABEL`, `JOB_STATE_LABEL`, `MERGE_STATE_LABEL`) and formatters (`since`, `formatRunDuration`, `formatSpan`, `jobSummary`) are exported with them. Stories `runs.story.tsx` and `queues.story.tsx` are tagged `!visual` until baselines are generated (needs Docker).
## Inputs

Inputs (4.5): `InputRequestCard`, `InputRequestsPanel` (with `InputRequestGroups`), `InputInbox`, `InputHistoryList` and `WaitingOnYouPanel`.

- **Links** go through the provider's `linkComponent`; every `href` in the view model is built by the app (`/epics/<key>`, `/steps/<id>#input-request-<id>`).
- **The clock** is the provider's `now()`. `InputRequestCard` counts its expiry down against it, re-reading every second while a request is open with an expiry; the `now` prop (ms) overrides it and stops the ticking. Stories and tests pass a fixed clock.
- **Order is the container's.** `InputRequestsPanel` and `InputInbox` keep the order they are given (open first: blocking, then urgent, then the longest waiting; the inbox's epics by their most pressing request). They group by scope (panel) or epic (inbox), keeping that order inside each group. `orderRequests` stays in the app, which has the timestamps.
- **The hash** is the container's: pass the request id from the address as `highlightId` and its closed group opens. The card's wrapper id is `inputRequestAnchor(id)`; the panel's is `INPUT_REQUESTS_ANCHOR`.

```tsx
<DesignSystemProvider linkComponent={RouterLink}>
  <InputRequestsPanel level="step" requests={requests} onAnswer={(id, body) => answer(id, body)} />
</DesignSystemProvider>
```

Stories: `inputs.story.tsx` (`Tracker/Organisms/Inputs`, epic-tracker theme, fixed clock).
