/// <reference types="vitest/config" />
import path from 'path'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { readdirSync, readFileSync } from 'fs'
import { registerTheme, themeIds } from './src/theme/registry/registry'
import { loadThemeFiles } from './src/theme/registry/themeFiles'
import { storyMatrix } from './src/storybook/storyMatrix'
// The saved themes of src/themes join the registry here too, so the screenshot matrix covers them.
const themesDir = path.resolve(__dirname, 'src/themes')
loadThemeFiles(
  Object.fromEntries(
    readdirSync(themesDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => [f, JSON.parse(readFileSync(path.join(themesDir, f), 'utf8'))]),
  ),
).forEach(registerTheme)
// import { peerDependencies } from "./package.json";

export default defineConfig({
  build: {
    lib: {
      // Fifteen entry points (the seven below plus `atoms`, `molecules`,
      // `organisms`, `templates`, `portal`, `tracker` and `email`, design-system-1 2.1): the whole library; `chat`, the headless chat hook
      // (`@agrippa-io/react-components/chat`), which imports React and nothing
      // else so a React Native app can use it without the web components;
      // `chat-ui` (`@agrippa-io/react-components/chat/ui`), the chat UI kit
      // (ConversationList, MessageList, Composer) on React and MUI alone, so a
      // browser app gets it without the root's email renderer (mjml);
      // `chat-testing` (`@agrippa-io/react-components/chat/testing`), the fake
      // history server and realtime source for apps' own stories and tests;
      // `theme` (`@agrippa-io/react-components/theme`), the shared MUI themes;
      // and `usage` (`@agrippa-io/react-components/usage`), the usage tiles,
      // quota bar and chart on React and MUI alone, so a browser app gets them
      // without the root's email renderer (mjml, which is Node-only);
      // and `notifications` (`@agrippa-io/react-components/notifications`), the
      // NotificationBell and NotificationList on React and MUI alone, likewise
      // free of mjml;
      // and `kits` (`@agrippa-io/react-components/kits`), the UI test kits for
      // the field components (ui-test-kits-1 3.1), pure functions over element ids;
      // and `ui` (`@agrippa-io/react-components/ui`), `uiProps`, the `data-ui`
      // constants and Panel, on React and MUI alone.
      entry: {
        index: './src/index.ts',
        chat: './src/hooks/chat/index.ts',
        'chat-ui': './src/components/molecules/Chat/index.ts',
        'chat-testing': './src/hooks/chat/testing/index.ts',
        theme: './src/theme/index.ts',
        usage: './src/components/molecules/Usage/index.ts',
        notifications: './src/components/molecules/Notifications/index.ts',
        ui: './src/components/atoms/Ui/index.ts',
        kits: './src/kits/index.ts',
        atoms: './src/components/atoms/index.ts',
        icons: './src/components/atoms/Icons/index.ts',
        molecules: './src/components/molecules/index.ts',
        organisms: './src/components/organisms/index.ts',
        templates: './src/components/templates/index.ts',
        portal: './src/portal/index.ts',
        tracker: './src/tracker/index.ts',
        provider: './src/provider/index.ts',
        email: './src/components/templates/email/index.ts',
      },
      name: '@agrippa-io/react-components', // Sets the name of the generated library.
      fileName: (format, entryName) => `${entryName}.${format}.js`, // index.es.js, chat.cjs.js, ...
      formats: ['cjs', 'es'], // Specifies the output formats (CommonJS and ES modules).
    },
    rollupOptions: {
      // Externalize consumer-controlled packages so the published library
      // does not embed its own copies of React / MUI / Emotion / Redux /
      // react-hook-form. Without this, consumers get duplicate React
      // instances (causing "Invalid hook call" errors when the host app's
      // React version differs by even a patch), duplicate MUI theme
      // contexts, and a ~2 MB unminified bundle.
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'react-redux',
        'react-hook-form',
        '@faire/mjml-react',
        /^@faire\/mjml-react\//,
        'mjml',
        'mjml-browser',
        'react-input-mask',
        // Field and MapGoogle (followups-3 chat-1-33): runtime dependencies the
        // consumer installs with the package, so the bundle does not inline them.
        'google-map-react',
        'credit-card-type',
        // design-system-1 6.5: text molecules; loaded lazily by the consumer's bundler.
        'mermaid',
        'react-markdown',
        'remark-gfm',
        'zod',
        /^zod\//,
        /^@emotion\//,
        /^@mui\//,
        /^@reduxjs\//,
      ],
    },
    sourcemap: true, // Generates source maps for debugging.
    emptyOutDir: true, // Clears the output directory before building.
  },
  plugins: [
    svgr({
      svgrOptions: { exportType: 'named', ref: true, svgo: false, titleProp: true },
      include: '**/*.svg',
    }),
    react(),
    // Generate .d.ts only for the publishable library surface. Without an
    // explicit config, dts() falls back to the root tsconfig.json (which only
    // excludes node_modules) and tries to emit declarations for every file
    // under src — including stories and tests. The story files import
    // `@storybook/react-vite`, whose package.json `exports` map can't be
    // resolved under `moduleResolution: "node"`, and the test files reference
    // vitest globals — both fail the dts pass and break `yarn build`. Point dts
    // at tsconfig.prod.json (which already excludes these) and exclude them
    // explicitly so the build never regresses if that tsconfig changes.
    dts({
      tsconfigPath: './tsconfig.prod.json',
      // Root the emitted declarations at `src` so the entry lands at
      // dist/index.d.ts (matching package.json `types`). Without this, dts
      // computes the entry root as the common ancestor of all included files —
      // and because tsconfig.prod.json's `include` spans both `src` and
      // `@types/svg.d.ts`, that ancestor is the repo root, pushing the entry to
      // dist/src/index.d.ts where consumers' TypeScript can't find it.
      entryRoot: 'src',
      exclude: [
        '**/*.story.tsx',
        '**/*.stories.tsx',
        '**/storybook/**',
        '**/*.test.ts',
        '**/*.test.tsx',
      ],
    }),
  ], // Uses the 'vite-plugin-dts' plugin for generating TypeScript declaration files (d.ts).
  test: {
    // The coverage gate (`yarn test:coverage`) measures the library source the
    // unit project exercises, at 100 on all four (the node-devkit preset).
    // Stories, fixtures, argTypes, type-only files and barrels hold no logic of
    // their own: stories run under the storybook project instead.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}', 'addons/**/*.{ts,tsx}'],
      exclude: [
        'addons/**/*.test.{ts,tsx}',
        'addons/**/index.ts',
        'addons/*/manager.tsx',
        'addons/*/preview.ts',
        'src/**/*.test.{ts,tsx}',
        'src/**/*.story.{ts,tsx}',
        'src/**/*.stories.{ts,tsx}',
        'src/**/storybook/**',
        'src/**/fixture/**',
        'src/**/@types/**',
        'src/**/*.d.ts',
        'src/**/types.ts',
        'src/**/index.ts',
      ],
      thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
    },
    // Two parallel projects share this config:
    //   - "unit" runs the existing src/**/*.test.ts(x) suite under jsdom
    //     (51 tests across 10 files). No change from the previous behavior.
    //   - "storybook" runs every story file under @storybook/addon-vitest's
    //     browser runner (Playwright/Chromium). Each story becomes a smoke
    //     test that fails if the component throws on mount; stories with
    //     `play()` blocks also have their interactions executed and asserted.
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          globals: true,
          environment: 'jsdom',
          setupFiles: './setupTests.ts',
          include: ['src/**/*.test.{ts,tsx}', 'addons/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs'],
          exclude: ['node_modules', 'storybook-static', 'src/**/*.story.{ts,tsx}'],
        },
      },
      // One storybook project per registered theme and mode (design-system-1 4.5): a theme
      // added to the registry gets its own smoke run with no other change.
      ...storyMatrix(themeIds()).map((cell) => ({
        extends: true as const,
        define: { 'import.meta.env.STORY_CELL': JSON.stringify(cell) },
        plugins: [
          storybookTest({
            configDir: path.join(__dirname, '.storybook'),
          }),
        ],
        test: {
          name: `storybook:${cell.theme}:${cell.mode}`,
          browser: {
            enabled: true,
            provider: 'playwright' as const,
            headless: true,
            instances: [{ browser: 'chromium' as const }],
          },
          setupFiles: ['./.storybook/vitest.setup.ts'],
        },
      })),
    ],
  },
})
