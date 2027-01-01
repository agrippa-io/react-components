/** The designer guide as data: the Themes/Guide story draws it; docs/theme-builder.md is the long form. */
export interface GuideStep {
  title: string
  text: string
  image?: string
  alt?: string
}

export interface GuideSection {
  id: string
  title: string
  steps: GuideStep[]
}

const img = (name: string) =>
  new URL(`../../../docs/theme-builder/${name}.png`, import.meta.url).href

export const GUIDE: GuideSection[] = [
  {
    id: 'change',
    title: '1. Change a theme',
    steps: [
      {
        title: 'Open the panel',
        text: 'Open Themes / Sheet / Atoms, then the Theme tab in the bottom panel. Pick the base theme and the mode (light or dark); edits go to the mode you selected.',
        image: img('1-open-panel'),
        alt: 'The Theme panel open on the atoms sheet',
      },
      {
        title: 'Change a value',
        text: 'In Palette, change Primary / Main. Every element on the sheet redraws as you type. Undo, Redo and Reset are in the bar.',
        image: img('2-change-colour'),
        alt: 'Primary changed to green',
      },
    ],
  },
  {
    id: 'new',
    title: '2. Make a new theme',
    steps: [
      {
        title: 'New from…',
        text: 'Choose the closest base, a name and an id. Extend the base keeps following it; Full copy stands alone.',
        image: img('3-new-theme'),
        alt: 'The New theme dialog',
      },
      {
        title: 'Edit it',
        text: 'Change what differs. Drafts are kept in your browser; the Drafts button lists, renames and deletes them.',
        image: img('4-new-theme-edited'),
        alt: 'The new theme with its own primary colour',
      },
    ],
  },
  {
    id: 'share',
    title: '3. Share it',
    steps: [
      {
        title: 'Share',
        text: 'The Share button makes a link that carries the draft. Whoever opens it gets the draft in their own Storybook.',
        image: img('5-share'),
        alt: 'The share link next to the Share button',
      },
    ],
  },
  {
    id: 'hand-over',
    title: '4. Hand it to a developer',
    steps: [
      {
        title: 'Save or export',
        text: 'Save to repo (in yarn start) writes src/themes/<id>.json. Export JSON or Export TypeScript downloads a file. Tell the developer the id and which app should use it.',
      },
    ],
  },
]
