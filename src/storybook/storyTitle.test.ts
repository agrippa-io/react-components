import { storyTitle, themeStoryTitle } from './storyTitle'

describe('storyTitle', () => {
  it('gives atoms and molecules a flat title, ignoring the product', () => {
    expect(storyTitle('atoms', 'StatusPill')).toBe('Atoms/StatusPill')
    expect(storyTitle('molecules', 'Panel', 'portal')).toBe('Molecules/Panel')
  })

  it('puts the product in the title of organisms and templates, generic by default', () => {
    expect(storyTitle('organisms', 'RunList')).toBe('Organisms/Generic/RunList')
    expect(storyTitle('organisms', 'RunList', 'portal')).toBe('Organisms/Portal/RunList')
    expect(storyTitle('templates', 'AppLayout', 'tracker')).toBe('Templates/Tracker/AppLayout')
  })

  it('titles a theme story', () => {
    expect(themeStoryTitle('Palette')).toBe('Themes/Palette')
  })
})
