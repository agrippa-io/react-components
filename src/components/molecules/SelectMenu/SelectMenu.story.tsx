import type { Meta, StoryObj } from '@storybook/react-vite'

import { SelectMenu } from './SelectMenu'

const meta: Meta<typeof SelectMenu> = {
  title: 'Molecules/SelectMenu',
  component: SelectMenu,
  args: {
    label: 'Environment',
    value: 'dev',
    onChange: () => {},
    options: [
      { value: 'dev', label: 'Development' },
      { value: 'prod', label: 'Production' },
    ],
  },
}
export default meta

export const Default: StoryObj<typeof SelectMenu> = {}
