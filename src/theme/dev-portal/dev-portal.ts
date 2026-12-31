import { parseThemeDefinition, type ThemeDefinition } from '../definition'

// The dev portal's theme (design-system-1 3.5): extends `agrippa` with no MUI
// overrides. Its hard-coded colours (environment chip, health status icon,
// deployments card, engagement and chart panels, doc code block, Mermaid) are
// named tokens with the same values, the same in light and dark as today.

const tone = (main: string, background: string, border: string) => ({ main, background, border })

const tokens = {
  /** AppShellTemplate: the portal's 280 px sidebar and 65 px navbar. */
  layout: { sideNavWidth: 280, topBarHeight: 65 },
  /** EnvironmentChip: text (main), fill and outline per environment. */
  environment: {
    prod: tone('#B3271E', '#FDECEA', '#F5B7B1'),
    staging: tone('#92400E', '#FEF3C7', '#FCD34D'),
    e2e: tone('#5B21B6', '#EDE9FE', '#C4B5FD'),
    dev: tone('#166534', '#DCFCE7', '#86EFAC'),
    local: tone('#3730A3', '#E0E7FF', '#A5B4FC'),
  },
  /** HealthStatusIcon. */
  health: {
    healthy: '#16A34A',
    unstable: '#EAB308',
    unavailable: '#DC2626',
    inactive: '#CBD5E1',
  },
  /** DeploymentsCard status dots. */
  deployment: {
    healthy: '#16A34A',
    progressing: '#2563EB',
    degraded: '#DC2626',
    suspended: '#EAB308',
    missing: '#94A3B8',
    unknown: '#CBD5E1',
  },
  /** AppEngagementPanel pie slices, in order. */
  chart: ['#4A90C2', '#A8C8E0', '#8FA4B8', '#2E6A99', '#B7C5D2', '#5E7387'],
  /** Single-series lines: daily active users and scorecard (`primary`), realtime drops (`danger`). */
  series: { primary: '#4A90C2', danger: '#C2412D' },
  /** DocContent code block. */
  code: { background: '#0F1B26', text: '#E6EDF3' },
  /** Mermaid diagram theme variables. */
  diagram: {
    primary: '#EAF2F9',
    primaryBorder: '#4A90C2',
    primaryText: '#1F2933',
    line: '#5E7387',
    secondary: '#F7FAFC',
    tertiary: '#FFFFFF',
  },
  /** LoCloudIcon gradient and fills. */
  cloud: { top: '#A8C8E0', bottom: '#4A90C2', body: '#8FA4B8', highlight: '#F7FAFC' },
}

export const devPortal: ThemeDefinition = parseThemeDefinition({
  id: 'dev-portal',
  name: 'Dev portal',
  extends: 'agrippa',
  modes: { light: { tokens }, dark: { tokens } },
})
