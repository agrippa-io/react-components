# components

## Overview

The Components tab of the theme builder (theme-builder-1 step 2.6): pick a MUI component, set its `defaultProps` with generated controls, and edit its `styleOverrides` and `variants` as JSON checked against the shape MUI expects.

## Usage

- `propTable.ts` is the curated table: each component the apps use, the props worth a control (select, boolean, number, text) and its `styleOverrides` slots. Add a component or prop by adding a row.
- `parseSlotJson(text, 'styleOverrides' | 'variants', component)` checks the text: overrides are `{ slot: style }` with known slots, variants are `[{ props, style }]`. Problems are listed by path; the draft keeps the last good value.
- `completionsFor(theme)` lists the theme's palette paths and spacing steps; the editor offers each as an **Insert** button that writes the resolved value (JSON cannot hold a function, so a theme reference is not written).
- Values are stored at `mui.components.<MuiName>.{defaultProps,styleOverrides,variants}` of the patch, so reset, undo and the changed count work as elsewhere.
