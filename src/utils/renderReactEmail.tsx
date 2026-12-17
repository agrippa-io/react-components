import React, { ComponentType } from 'react'

// `.js`: @faire/mjml-react has no `exports` map, so Node's ESM resolver (which
// a consumer's Vitest uses for node_modules) needs the file's full name.
import { render } from '@faire/mjml-react/utils/render.js'

export const renderReactEmail = (Component: ComponentType<any>, data: any): string => {
  const { html } = render(<Component {...data} />)
  return html
}
