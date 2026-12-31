import React from 'react'

import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  GooglePlacesAutocomplete,
  IGooglePlacesAutocompleteProps,
} from '../GooglePlacesAutocomplete'
import { GooglePlacesAutocompleteArgTypes } from './GooglePlacesAutocomplete.argTypes'
import { MapGoogleConfig } from '../../../../../../config'

const meta: Meta<typeof GooglePlacesAutocomplete> = {
  title: 'Components / molecules / MapGoogle / GooglePlacesAutocomplete',
  component: GooglePlacesAutocomplete,
  argTypes: GooglePlacesAutocompleteArgTypes,
  // Loads Google's script and tiles at run time: no stable screenshot.
  tags: ['!visual'],
  args: {
    config: {
      apiKey: MapGoogleConfig.apiKey,
    },
  },
}
export default meta

export const AutocompleteAPIOverview: StoryObj<typeof GooglePlacesAutocomplete> = {
  render: (args: IGooglePlacesAutocompleteProps) => <GooglePlacesAutocomplete {...args} />,
}
