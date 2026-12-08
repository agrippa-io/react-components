# MapGoogle components

Google Maps and Places components.

| Component | What it is |
|---|---|
| `MapGoogle` | A `google-map-react` map, with an optional `MapGoogleConfigTable` (`debug`) |
| `GooglePlacesAutocomplete` | A Places search field that resolves predictions to `IPlace`s |
| `PlaceList`, `PlaceListItemSimple`, `PlaceListItemDetailed` | Lists of places |

## Importing

From the package root:

```tsx
import { MapGoogle } from '@agrippa-io/react-components'

<MapGoogle config={{ apiKey: myBrowserKey }} />
```

The package ships no Google key. Each consumer passes its own browser key in
`config.apiKey`. `MapGoogleConfig` in `config/` reads the Storybook key
(`STORYBOOK_GOOGLE_MAPS_API_KEY`) and is not exported. `google-map-react` is a
runtime dependency the package installs; the library build leaves it out of the
bundle.
