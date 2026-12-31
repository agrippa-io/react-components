import React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { AtomsSheet } from './AtomsSheet'

const meta: Meta = { title: 'Atoms/All', parameters: { layout: 'padded' } }
export default meta

/**
 * Every atom once, with fixed props: the sheet the theme pages show next to a
 * palette, so a theme reads on real elements. No hard-coded theme.
 */
export const Default: StoryObj = { render: () => <AtomsSheet /> }
