# OnboardingChecklist

The "Get started" card: progress bar, each step done or open, and the link that completes an open one. Level: organisms. Story: `Organisms/Generic/OnboardingChecklist`. One component for the tracker and the portal (signup-1 5.3), so both show the same list.

| Prop | Notes |
| --- | --- |
| `items` | `{ key, title, hint?, doneText?, done, action?: { label, to } }`. The app maps its milestones (the journey service's `tracker-milestones`) to this. |
| `status` | `loading` (skeleton), `ready` (default) or `error` (retry state). |
| `onRetry` | Called by the error state's Retry. |
| `hideWhenComplete` | Renders nothing once every item is done. |
| `title`, `completeText` | Text, English defaults. |

`trackerChecklistItems(milestones, { links, doneText })` maps the journey service's seven tracker milestones (`TRACKER_CHECKLIST_KEYS`) to items with one shared set of titles and hints (`TRACKER_CHECKLIST_COPY`); each app passes only where its open steps lead (`links`), so the tracker and the portal say the same words.

Links go through the `DesignSystemProvider` link component; the component never fetches or navigates. Ids: `data-ui="onboarding-checklist"`, `data-milestone="<key>"` and `data-reached="true|false"` on each row.
