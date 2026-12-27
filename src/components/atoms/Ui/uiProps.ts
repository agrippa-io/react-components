// The ui-contract-1 element id. `ui` is emitted as `data-ui`; `sensitive`
// as `data-ui-sensitive` (the bridge then reports only visible and focused).
export const UI_ATTR = 'data-ui'
export const UI_PANEL_ATTR = 'data-ui-panel'
export const UI_SENSITIVE_ATTR = 'data-ui-sensitive'
export const UI_CUSTOM_ATTR = 'data-ui-custom'

export interface IUiProps {
  /** Stable element id, a literal, unique within its panel. Never derived from visible text. */
  ui?: string
  /** The element holds sensitive input: the bridge never reports more than visible and focused. */
  sensitive?: boolean
  /** A custom component with a `ui` id that is not a shared field: the bridge reports only visible, enabled, focused and error text. */
  custom?: boolean
}

export interface IUiAttributes {
  'data-ui'?: string
  'data-ui-sensitive'?: 'true'
  'data-ui-custom'?: 'true'
}

/**
 * Data attributes for an element. Use it where MUI is used directly:
 * `<Button {...uiProps('save')}>`, `<InputBase {...uiProps('cardNumber', { sensitive: true })} />`.
 */
export const uiProps = (
  id?: string,
  options: { sensitive?: boolean; custom?: boolean } = {},
): IUiAttributes => {
  const attributes: IUiAttributes = {}
  if (id) attributes['data-ui'] = id
  if (id && options.sensitive) attributes['data-ui-sensitive'] = 'true'
  if (id && options.custom) attributes['data-ui-custom'] = 'true'
  return attributes
}
