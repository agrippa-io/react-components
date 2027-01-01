# compare

Before and after (theme-builder-1 step 3.3).

A toolbar switch (`themeCompare`, in the addon's preview `globalTypes`): `Draft only` (default), `Before | after (side by side)` and `Before | after (divider)`. It applies only while a draft is selected; the decorator then draws the story twice, on the draft's base theme (before) and on the draft (after), in the toolbar's colour mode. The divider view stacks the two and clips the "after" layer at the divider position; drag it, or focus it and use the arrow keys. Both sides read the registry on every render, so an edit redraws both with no remount.
