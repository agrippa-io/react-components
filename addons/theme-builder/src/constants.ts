export const ADDON_ID = 'agrippa/theme-builder'
export const PANEL_ID = `${ADDON_ID}/panel`
export const TOOL_ID = `${ADDON_ID}/tool`
export const PANEL_TITLE = 'Theme'

/** The theme sheets (story titles `Themes/Sheet/<name>`): one canvas per level, so one edit is seen everywhere. The panel has a shortcut to each. */
export const SHEETS = [
  { id: 'atoms', name: 'Atoms', storyId: 'themes-sheet-atoms--default' },
  { id: 'molecules', name: 'Molecules', storyId: 'themes-sheet-molecules--default' },
  { id: 'organisms', name: 'Organisms', storyId: 'themes-sheet-organisms--default' },
  { id: 'page', name: 'Page', storyId: 'themes-sheet-page--default' },
] as const
