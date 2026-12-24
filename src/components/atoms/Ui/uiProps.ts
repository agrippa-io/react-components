// The ui-contract-1 element id. `ui` is emitted as `data-ui`; `sensitive`
// as `data-ui-sensitive` (the bridge then reports only visible and focused).
export const UI_ATTR = 'data-ui'
export const UI_PANEL_ATTR = 'data-ui-panel'
export const UI_SENSITIVE_ATTR = 'data-ui-sensitive'

export interface IUiProps {
  /** Stable element id, a literal, unique within its panel. Never derived from visible text. */
  ui?: string
  /** The element holds sensitive input: the bridge never reports more than visible and focused. */
  sensitive?: boolean
}

export interface IUiAttributes {
  'data-ui'?: string
  'data-ui-sensitive'?: 'true'
}

/**
 * Data attributes for an element. Use it where MUI is used directly:
 * `<Button {...uiProps('save')}>`, `<InputBase {...uiProps('cardNumber', { sensitive: true })} />`.
 */
export const uiProps = (id?: string, options: { sensitive?: boolean } = {}): IUiAttributes => {
  const attributes: IUiAttributes = {}
  if (id) attributes['data-ui'] = id
  if (id && options.sensitive) attributes['data-ui-sensitive'] = 'true'
  return attributes
}
