# transfer

## Overview

Import and export of the theme builder (theme-builder-1 4.3): the draft as a JSON file or a TypeScript file, and a JSON definition read back as a validated draft.

## Usage

- `exportJson(draft)` prints the resolved definition (base as `extends`). `exportTs(draft)` prints `export const <id>: ThemeDefinition = …` (kebab-case id as camelCase) and `createDesignTheme` calls for light and dark, for use outside the platform. `exportFile(draft, format)` adds the filename and mime type.
- `importJson(text, bases, fallbackBase)` returns `{ ok: true, draft }` or `{ ok: false, issues }` (path and message). The text is checked with `themeDefinitionSchema`; its `extends` (else the current base) must be one of `bases`.
- `TransferBar` (in the panel bar) has Export JSON, Export TypeScript and Import JSON. An import replaces the draft as one undo step; an invalid file lists its problems and changes nothing.
- Design tools (theme-builder-1 fu-8, `../interchange`): `exportDtcg` writes W3C design tokens (a `light` and a `dark` set, tokens named by their definition path, `$type` color / fontFamily / number), `exportFigma` a Figma variable collection (`a/b/c` names, COLOR / FLOAT / STRING, a value per mode). `importTokens` reads either onto the current draft (aliases `{a.b}` resolved; only the palette, typography, shape, spacing and `tokens` groups are accepted; component overrides are not exchanged). `TransferBar` has Export W3C tokens, Export Figma variables and Import tokens.
