# typography

## Overview

The Typography tab of the Theme panel (theme-builder-1 step 2.3). It edits `mui.typography` of the draft: the font family (the self-hosted set as ready-made stacks, or any custom stack), the base size, and for each MUI variant its size, weight, line height and letter spacing. A live specimen below the fields renders every variant with the draft built in the current mode.

## Usage

- `typographyTab` is an `EditorTab` and replaces the placeholder in `defaultTabs`.
- Each field shows the base theme's value until the draft changes it; the changed marker resets it. Weight is written as a number, the base size as a number of px.
- `VARIANTS`, `fontSuggestions`, `typographyPath` and `baseOf` are exported for other editors.
