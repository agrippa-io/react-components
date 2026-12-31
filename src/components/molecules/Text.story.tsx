import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { MarkdownView } from './MarkdownView'
import { MarkdownBlock } from './MarkdownBlock'
import { InlineMarkdown } from './InlineMarkdown'
import { CopyableCode } from './CopyableCode'
import { JsonViewer } from './JsonViewer'
import { DiffView } from './DiffView'
import { Mermaid } from './Mermaid'

const meta: Meta = { title: 'Molecules/Text and code' }
export default meta

type Story = StoryObj

const doc =
  '# Release notes\n\nSome **bold**, `code` and a [link](https://example.com).\n\n- one\n- two\n\n| a | b |\n|---|---|\n| 1 | 2 |'

export const Markdown: Story = { render: () => <MarkdownView source={doc} /> }
export const Block: Story = {
  render: () => <MarkdownBlock source={doc} maxHeight={160} label="Notes" />,
}
export const Inline: Story = {
  render: () => (
    <p>
      Run <InlineMarkdown source="`yarn build` then **ship**" /> today.
    </p>
  ),
}
export const Copyable: Story = {
  render: () => <CopyableCode code="npm install @agrippa-io/react-components" label="Install" />,
}
export const Json: Story = {
  render: () => (
    <JsonViewer value={{ id: 1, tags: ['a', 'b'], nested: { ok: true } }} label="Payload" />
  ),
}
export const JsonEmpty: Story = { render: () => <JsonViewer value={null} label="Payload" /> }
export const Diff: Story = { render: () => <DiffView before={'a\nb\nc'} after={'a\nx\nc\nd'} /> }
export const Diagram: Story = {
  render: () => <Mermaid chart={'graph TD\n  A[Start] --> B[End]'} caption="Flow" />,
}
