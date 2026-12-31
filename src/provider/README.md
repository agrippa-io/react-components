# DesignSystemProvider

## Overview

One provider (design-system-1 D4) carries a link component, a clock and a theme.
`AppLink` and `useNow` read from it. With no provider: a plain anchor and the real clock.

## Usage

```tsx
<DesignSystemProvider linkComponent={TanStackLink} now={() => fixedDate} theme={darkTheme}>
  <AppLink to="/cases">Cases</AppLink>
</DesignSystemProvider>
```

The link component takes `to`. Permission checks stay in the app: a component takes `disabled`, `hidden` or `deniedReason`.
