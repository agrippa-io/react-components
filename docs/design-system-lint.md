# Design system import rules (design-system-1 2.3)

ESLint (`.eslintrc` overrides) fails the build when:

- anything under `src/components`, `src/portal` or `src/tracker` imports a router (`react-router*`), Redux, React Query, an API client (`axios`, `ky`, `swr`, Apollo) or an `api` folder. Take data and links as props, or from `DesignSystemProvider`.
- an atom imports a molecule, organism or template; a molecule an organism or template; an organism a template.
- a generic folder (`components`, `hooks`, `theme`, `utils`, `kits`, `services`) imports a product folder (`src/portal`, `src/tracker`).

Story and test files are exempt from the layer rules (a story may render an organism around a molecule). The layer rules use `@typescript-eslint/no-restricted-imports` so they do not replace the library rule (`no-restricted-imports`) in the same file. Tested in `src/lintBoundaries.test.ts`.
