export * from './registry'

// Loads every file of src/themes into the registry (theme-builder-1 4.5). Not part of
// `./registry` so that Node code (the Vite config) can read the registry without Vite's glob.
import './files'
