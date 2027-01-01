# shape

## Overview

The Shape and spacing tab of the theme builder (theme-builder-1 2.4): border radius, the spacing unit, breakpoints, z-index, shadows and the layout tokens (side nav width, bar height, page padding).

## Usage

- `SHAPE_GROUPS` lists the number fields (path in a mode's patch, units, how to read the base theme's value); `ShapeView` renders them with the field kit, so each has the changed marker, reset and light / dark link.
- Radius and spacing write `mui.shape.borderRadius` and `mui.spacing`; breakpoints `mui.breakpoints.values.*`; z-index `mui.zIndex.*`; layout `tokens.layout.*` (px).
- Shadows are one list (`mui.shadows`, 25 entries). A patch cannot set one array item, so an edit writes the whole list (`withShadow`); reset drops it and the base shows again.
- `shapeTab` is the `EditorTab` that replaces the placeholder in `defaultTabs`.
