import * as root from '../../index'
import * as molecules from './index'

// Every molecule kit is exported from the package root (followups-3 chat-1-33).
// Field and MapGoogle were left out of the root before, so they never reached
// dist.
describe('molecule exports', () => {
  const names = [
    // Field
    'FieldAutocomplete',
    'FieldCreditCardNumber',
    'FieldCreditCardExpiration',
    'FieldText',
    // MapGoogle
    'MapGoogle',
    'MapGoogleConfigTable',
    'PlaceList',
    'PlaceListItemSimple',
    'PlaceListItemDetailed',
    'GooglePlacesAutocomplete',
    // Usage
    'QuotaBar',
    'UsageChart',
    'UsageDonut',
    'UsageTile',
    // Chat
    'MessageList',
    'MessageEditor',
    'Composer',
    // PageHeader
    'PageHeader',
    'Breadcrumbs',
    // Dialogs and drawers
    'ConfirmDialog',
    'ConfirmActionDialog',
    'FormDialog',
    'FormDrawer',
    // Controls
    'ThemeModeToggle',
    'ExpandButton',
    'FilterBar',
    'TabBar',
    'SavedViewsMenu',
    'SelectMenu',
    // Data display
    'ScoreBar',
    'ProgressFigure',
    'TallyBar',
    'LinkList',
    'KeyValueList',
    'StatTile',
    // Notifications
    'NotificationBell',
    'NotificationList',
    // States
    'EmptyState',
    'ErrorState',
    'ForbiddenState',
    'LoadingState',
    'QueryState',
    // Navigation
    'NavLink',
    'NavSection',
    'UserMenu',
  ] as const

  it.each(names)('the molecules barrel exports %s', (name) => {
    expect((molecules as Record<string, unknown>)[name]).toBeDefined()
  })

  it.each(names)('the package root exports the same %s', (name) => {
    expect((root as Record<string, unknown>)[name]).toBe(
      (molecules as Record<string, unknown>)[name],
    )
  })

  it('does not publish the Storybook Google Maps config', () => {
    expect((root as Record<string, unknown>).MapGoogleConfig).toBeUndefined()
  })
})
