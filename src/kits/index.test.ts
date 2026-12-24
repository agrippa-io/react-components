import * as kits from './index'

describe('kits barrel', () => {
  it('exports one kit per field component', () => {
    expect(
      [kits.textKit, kits.selectKit, kits.checkboxKit, kits.dateKit, kits.autocompleteKit].map(
        (k) => k.name,
      ),
    ).toEqual(['text', 'select', 'checkbox', 'date', 'autocomplete'])
  })
})
