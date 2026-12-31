# channel

The channel protocol of the theme builder (epic decision D4). The **manager owns the draft**; the preview mirrors it.

| Event                                  | Direction         | Payload                               |
| -------------------------------------- | ----------------- | ------------------------------------- |
| `agrippa/theme-builder/draft-changed`  | manager → preview | `{ draft: Draft \| null }`            |
| `agrippa/theme-builder/draft-selected` | manager → preview | `{ id: string \| null }`              |
| `agrippa/theme-builder/request-state`  | preview → manager | none; answered with both events above |

```ts
// manager
const owner = connectOwner(addons.getChannel())
owner.publish({ draft, selectedId: draft.id })
// preview
const follower = connectFollower(addons.getChannel(), (state) => rerender(state))
```

`connectFollower` sends `request-state` at once, so a preview that loads or reloads after the manager catches up. `publish` emits only what changed.
