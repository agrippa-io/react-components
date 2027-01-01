# rebuild

The rebuild test (theme-builder-1 5.2). A scripted session starts from a draft of `agrippa` and applies edits through the draft functions (`commit` + `setValue`) until the built theme equals the built `epic-tracker`: the tokens, and the MUI palette, shape and typography, in both modes.

Phase one writes every leaf of epic-tracker's definition. Phase two sets what epic-tracker leaves to MUI's derivation where agrippa pins it (a colour's light and dark, contrast text), found by comparing the built themes.

One limit it documents: a draft overrides a base value but cannot remove one, so what agrippa sets and epic-tracker does not (the link colour, button and app bar overrides) stays. The test asserts that this is the only difference in `components`.
