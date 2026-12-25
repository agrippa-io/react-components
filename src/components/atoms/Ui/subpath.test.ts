import { UI_ATTR, uiProps } from './index'

describe('ui subpath entry', () => {
  it('exports uiProps and the constants without pulling mjml', () => {
    expect(UI_ATTR).toBe('data-ui')
    expect(uiProps('save')).toEqual({ 'data-ui': 'save' })
  })
})
