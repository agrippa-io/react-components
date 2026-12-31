import * as kits from './index'

describe('kits barrel', () => {
  it('exports one kit per field and composite component', () => {
    expect(
      [
        kits.textKit,
        kits.selectKit,
        kits.checkboxKit,
        kits.dateKit,
        kits.autocompleteKit,
        kits.paymentKit,
        kits.addressKit,
        kits.dataTableKit,
        kits.confirmDialogKit,
        kits.pillKit,
        kits.linkKit,
        kits.badgeKit,
      ].map((k) => k.name),
    ).toEqual([
      'text',
      'select',
      'checkbox',
      'date',
      'autocomplete',
      'payment',
      'address',
      'dataTable',
      'confirmDialog',
      'pill',
      'link',
      'badge',
    ])
  })
})
