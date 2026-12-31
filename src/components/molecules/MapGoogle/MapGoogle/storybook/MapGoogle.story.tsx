import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import { IMapGoogleProps } from '../@types'
import { MapGoogle } from '../MapGoogle'
import { MapGoogleArgTypes } from './MapGoogle.argTypes'
import { MapGoogleConfig } from '../../../../../../config'

const meta: Meta<typeof MapGoogle> = {
  title: 'Components / molecules / MapGoogle / MapGoogle',
  component: MapGoogle,
  argTypes: MapGoogleArgTypes,
  // Loads Google's script and tiles at run time: no stable screenshot.
  tags: ['!visual'],
  args: {
    config: MapGoogleConfig,
  },
}
export default meta

export const MapGoogleOverview: StoryObj<typeof MapGoogle> = {
  render: (args: IMapGoogleProps) => <MapGoogle {...args} />,
}
