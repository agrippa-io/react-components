// Local Storybook preset (theme-builder-1 D2): not an npm package. Storybook loads this file
// as plain JavaScript; the manager and preview entries are TypeScript that its bundlers compile.
import { fileURLToPath } from 'node:url'

const entry = (file) => fileURLToPath(new URL(file, import.meta.url))

export const managerEntries = (entries = []) => [...entries, entry('./manager.tsx')]

export const previewAnnotations = (entries = []) => [...entries, entry('./preview.ts')]
