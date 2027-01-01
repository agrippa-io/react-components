import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { OrganismsSheet } from './sheets'

const meta: Meta = { title: 'Themes/Sheet/Organisms', parameters: { layout: 'padded' } }
export default meta

/** Every organisms element on one canvas: one edit in the Theme panel is seen on all of them. */
export const Default: StoryObj = { render: () => <OrganismsSheet /> }
