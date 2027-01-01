# channel

The channel protocol of the theme builder (epic decision D4). The **manager owns the draft**; the preview mirrors it.

| Event                                  | Direction         | Payload                                                                                                        |
| -------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------- |
| `agrippa/theme-builder/draft-changed`  | manager → preview | `{ draft: Draft \| null }`                                                                                     |
| `agrippa/theme-builder/draft-selected` | manager → preview | `{ id: string \| null }`                                                                                       |
| `agrippa/theme-builder/request-state`  | preview → manager | none; answered with both events above                                                                          |
| `agrippa/theme-builder/draft-error`    | preview → manager | `{ id, error: string \| null }`: the draft failed to build (the last good theme stays) or `null` when it built |

| `agrippa/theme-builder/request-themes` | manager → preview | none; answered with `themes` |
| `agrippa/theme-builder/themes` | preview → manager | `{ themes: ThemeDefinition[] }`: every registered theme, sent on load and on request |

The manager bundle cannot load `src/themes/*.json` (`import.meta.glob`), so its base picker would list only the built-in themes. `publishThemes` (preview) sends the registry's definitions and `subscribeThemes` (manager) registers them and redraws the panel, so saved themes are base choices in `storybook dev` and in a static build.

```ts
// manager
const owner = connectOwner(addons.getChannel())
owner.publish({ draft, selectedId: draft.id })
// preview
const follower = connectFollower(addons.getChannel(), (state) => rerender(state))
```

`connectFollower` sends `request-state` at once, so a preview that loads or reloads after the manager catches up. `publish` emits only what changed.
