// Self-hosted fonts (design-system-1 D12), through @fontsource: Roboto (agrippa),
// IBM Plex Sans, Sans Condensed and Mono (the Epic Tracker). Importing the theme
// entry loads them, so no theme depends on Google Fonts and screenshots stay stable.
import '@fontsource/roboto/300.css'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-sans-condensed/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'

/** The font families the registered themes use. */
export const designFonts = [
  'Roboto',
  'IBM Plex Sans',
  'IBM Plex Sans Condensed',
  'IBM Plex Mono',
] as const
