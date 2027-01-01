import React, { useMemo } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { createDesignTheme, getThemeDefinition } from '../../../../src/theme'
import type { Draft } from '../draft'
import { resolveDraft } from '../draft'
import { FontStackField, NumberField, SelectField } from '../fields'
import type { EditorProps, EditorTab } from '../Panel'
import {
  FONT_WEIGHTS,
  VARIANTS,
  baseOf,
  baseSizeOf,
  fontSuggestions,
  typographyPath,
} from './typography'
import type { Variant } from './typography'

const build = (draft: Draft, mode: EditorProps['mode']) => {
  try {
    return createDesignTheme(resolveDraft(draft), mode, { resolve: getThemeDefinition })
  } catch {
    return null
  }
}

/** The Typography tab: families, base size, each variant's properties, and a live specimen. */
export const TypographyView = (props: EditorProps) => {
  const { draft, mode, edit } = props
  const common = { draft, mode, edit }
  const base = useMemo(
    () => build({ ...draft, patch: { light: {}, dark: {} } }, mode),
    [draft.base, mode],
  )
  const built = useMemo(() => build(draft, mode), [draft, mode])
  if (!base || !built)
    return <div role="alert">The draft does not build, so typography cannot be edited.</div>

  return (
    <div data-testid="theme-builder-typography">
      <section aria-label="Families and size">
        <FontStackField
          {...common}
          path={typographyPath('fontFamily')}
          label="Font family"
          base={base.typography.fontFamily}
          suggestions={fontSuggestions}
        />
        <NumberField
          {...common}
          path={typographyPath('fontSize')}
          label="Base size"
          base={baseSizeOf(base)}
          units={['']}
        />
      </section>
      {VARIANTS.map((variant: Variant) => (
        <section key={variant} aria-label={variant}>
          <h4 style={{ margin: '12px 0 0' }}>{variant}</h4>
          <NumberField
            {...common}
            path={typographyPath(variant, 'fontSize')}
            label={`${variant} size`}
            base={baseOf(base, variant, 'fontSize')}
            units={['rem', 'px', 'em']}
            step={0.125}
          />
          <SelectField
            {...common}
            path={typographyPath(variant, 'fontWeight')}
            label={`${variant} weight`}
            base={String(baseOf(base, variant, 'fontWeight'))}
            options={FONT_WEIGHTS}
            parse="number"
          />
          <NumberField
            {...common}
            path={typographyPath(variant, 'lineHeight')}
            label={`${variant} line height`}
            base={baseOf(base, variant, 'lineHeight')}
            units={['']}
            step={0.05}
          />
          <NumberField
            {...common}
            path={typographyPath(variant, 'letterSpacing')}
            label={`${variant} letter spacing`}
            base={baseOf(base, variant, 'letterSpacing')}
            units={['em', 'px', 'rem']}
            step={0.005}
          />
        </section>
      ))}
      <section aria-label="Specimen" data-testid="theme-builder-specimen">
        <ThemeProvider theme={built}>
          <div style={{ background: built.palette.background.paper, padding: 16 }}>
            {VARIANTS.map((variant) => (
              <Typography key={variant} variant={variant} color="text.primary" gutterBottom>
                {variant}: The quick brown fox jumps over the lazy dog
              </Typography>
            ))}
          </div>
        </ThemeProvider>
      </section>
    </div>
  )
}

export const typographyTab: EditorTab = {
  id: 'typography',
  title: 'Typography',
  render: (props) => <TypographyView {...props} />,
}
