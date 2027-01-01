# Theme builder: designer guide

## Overview

The theme builder is the **Theme** panel in the Storybook of `react-components`. You pick a theme, change a colour, a font or a component's default, and every story redraws with it at once. When the theme is right you save it as a theme definition (one JSON file) that the apps can use. You do not need to write code for any of it.

Open Storybook (`yarn start`, http://localhost:4503, or the deployed one). The pictures below come from `yarn docs:screenshots`.

## Use cases

- [Change a theme](#1-change-a-theme): make the primary colour of an existing theme greener.
- [Make a new theme](#2-make-a-new-theme): start from a theme that is close and change what differs.
- [Share it](#3-share-it): send a link so a colleague sees your draft.
- [Hand it to a developer](#4-hand-it-to-a-developer): a JSON or TypeScript file, or the repo itself.

## Usage

### 1. Change a theme

1. In the sidebar open **Themes → Sheet → Atoms**. A sheet draws a whole level of the design system on one page, so one change shows on every element. The buttons **Atoms, Molecules, Organisms, Page** in the panel jump between sheets.
2. Open the **Theme** tab in the bottom panel (or click **Theme** in the toolbar).
3. Pick the **Base theme** (`agrippa`, `epic-tracker`, `dev-portal`) and the mode, **light** or **dark**. Edits go to the mode you have selected, so make each change in both.

![The Theme panel open on the atoms sheet](theme-builder/1-open-panel.png)

4. In the **Palette** tab change **Primary → Main**: type a hex value or use the colour field. The sheet redraws as you type. The panel also checks contrast (see the **Contrast** tab) and shows, for each value, how many places use it (**Used by**).

![Primary changed to green: links, avatar and progress bar follow](theme-builder/2-change-colour.png)

Other tabs: **Typography** (font family and sizes), **Shape and spacing**, **Tokens** (status colours, charts, surfaces, layout), **Components** (a component's default props and style), **Raw JSON** (everything, for the last detail).

Made a mistake? **Undo** and **Redo** step through your changes, **Reset** clears all of them. The toolbar's **Compare** switch shows the story on the base theme and on your draft side by side.

### 2. Make a new theme

1. Click **New from…**. Choose the base that is closest to what you want, type a **Name**; the **Id** fills in (lower-case letters, digits and dashes; it must not exist yet).
2. Choose **Extend the base** (your draft stores only what you change, so it keeps following the base) or **Full copy** (every value is copied; the theme stands alone). Extend is the usual choice.

![The New theme dialog](theme-builder/3-new-theme.png)

3. Click **Start** and edit as in step 1.

![The new theme with its own primary colour](theme-builder/4-new-theme-edited.png)

Your draft is kept in your browser as you work; closing the tab loses nothing. **Drafts** lists them, with Open, Duplicate, Rename and Delete.

![The drafts list](theme-builder/6-drafts.png)

### 3. Share it

Click **Share**. The panel puts a link in the address and shows it. Whoever opens the link gets your draft in their own Storybook, saved to their drafts (yours is never overwritten). The draft travels inside the link, not on a server, so it works on the deployed Storybook.

![The share link next to the Share button](theme-builder/5-share.png)

Chat apps may cut very long links; for a large theme send a file instead (next step).

### 4. Hand it to a developer

Pick what fits:

| Way | How | Who uses it |
|---|---|---|
| **Save to repo** | Button in `yarn start` only. Writes `src/themes/<id>.json` after checking it is valid, and shows the file and the git change. `agrippa`, `dev-portal` and `epic-tracker` ask you to confirm first, naming the apps that use them. Commit the file in a pull request. | A developer on the repo, or you, if you work in it |
| **Export JSON** | Downloads `<id>.json`, the same definition. A developer drops it in `src/themes/`. **Import JSON** loads such a file back as a draft. | Anyone |
| **Export W3C tokens** / **Export Figma variables** | Downloads `<id>.tokens.json` (W3C design tokens, a `light` and a `dark` set) or `<id>.figma.json` (one Figma variable collection with a light and a dark mode). Palette, typography, shape, spacing and the token groups are included; component overrides are not. **Import tokens** reads either file back onto the draft (one undo step). | A designer working in Figma or a token tool |
| **Export TypeScript** | Downloads a `.ts` file with the definition and `createDesignTheme` calls, for use outside the platform. | An app that does not use the registry |

The registry loads every file in `src/themes/`, so a saved theme appears in the Theme menu, the **Themes** pages and the **All themes** grid with no code change. An app shows it with `<DesignThemeProvider theme="<id>">`. To try a draft in a running app in development, add `?designTheme=<payload>` to its address, where the payload is the value after `#theme-draft=` in the **Share** link (the epic tracker and the dev portal both accept it; ignored in production builds).

What to tell the developer: the theme id, the file, and which app should use it. The rest is in [`themes.md`](themes.md).

## Architecture

```mermaid
flowchart LR
  D[Designer edits in the Theme panel] --> S[Draft in the browser]
  S --> V[Every story redraws]
  S -->|Share| L[Link]
  S -->|Export| F[JSON / TypeScript file]
  S -->|Save to repo, dev only| R[src/themes/id.json]
  R --> A[Apps: DesignThemeProvider]
  F --> R
```

## Dependencies

| Dependency | Kind | Used for | Env var |
|---|---|---|---|
| Storybook 10 (`yarn start`) | tool | the panel and the sheets | none |
| `addons/theme-builder` | in repo | the panel, drafts, share, export | none |
| Playwright (`yarn docs:screenshots`) | dev tool | the pictures in this guide | none |
