import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { PageSheet } from './sheets'

const meta: Meta = { title: 'Themes/Sheet/Page', parameters: { layout: 'padded' } }
export default meta

/** Every page element on one canvas: one edit in the Theme panel is seen on all of them. */
export const Default: StoryObj = { render: () => <PageSheet /> }
