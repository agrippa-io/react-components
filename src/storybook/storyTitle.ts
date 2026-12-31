// Story titles are fixed (design-system-1 D9):
//   Atoms/<Name>, Molecules/<Name>,
//   Organisms/<Generic|Portal|Tracker>/<Name>, Templates/<Generic|Portal|Tracker>/<Name>,
//   Themes/<Name>.

export type StoryLevel = 'atoms' | 'molecules' | 'organisms' | 'templates'
export type StoryProduct = 'generic' | 'portal' | 'tracker'

const LEVEL_TITLES: Record<StoryLevel, string> = {
  atoms: 'Atoms',
  molecules: 'Molecules',
  organisms: 'Organisms',
  templates: 'Templates',
}

const PRODUCT_TITLES: Record<StoryProduct, string> = {
  generic: 'Generic',
  portal: 'Portal',
  tracker: 'Tracker',
}

/** `storyTitle('organisms', 'RunList', 'portal')` is `Organisms/Portal/RunList`. Atoms and molecules take no product. */
export function storyTitle(
  level: StoryLevel,
  name: string,
  product: StoryProduct = 'generic',
): string {
  if (level === 'atoms' || level === 'molecules') return `${LEVEL_TITLES[level]}/${name}`
  return `${LEVEL_TITLES[level]}/${PRODUCT_TITLES[product]}/${name}`
}

/** `Themes/<Name>`. */
export const themeStoryTitle = (name: string): string => `Themes/${name}`
