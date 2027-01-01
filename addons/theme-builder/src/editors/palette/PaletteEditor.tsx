import React, { useMemo } from 'react'
import { ColourField, fieldState } from '../../fields'
import type { EditorProps } from '../../Panel'
import {
  DERIVED,
  GROUPS,
  INTENTS,
  basePalette,
  colourOf,
  describeContrast,
  effectivePalette,
  rate,
} from './palette'

const Badge = ({ fg, bg, label }: { fg?: string; bg?: string; label: string }) => {
  const result = rate(fg, bg)
  return (
    <span
      data-testid={`contrast-${label}`}
      data-pass={result.pass}
      title={`${label}: ${describeContrast(result)}`}
      style={{ fontSize: 12, color: result.ratio === null || result.pass ? 'inherit' : '#c62828' }}
    >
      Aa {describeContrast(result)}
    </span>
  )
}

/** The Palette tab: six intents with derived colours, background, text, divider and action, contrast beside each text pair. */
export const PaletteEditor = ({ draft, mode, edit, focus }: EditorProps) => {
  const built = useMemo(() => effectivePalette(draft, mode), [draft, mode])
  const base = useMemo(() => basePalette(draft, mode), [draft.base, mode])
  // While the draft does not build, show the base's values so the editor stays usable.
  const shown = built ?? base
  const swatches = [
    ...new Set(
      INTENTS.map((i) => colourOf(shown, i, 'main')).filter(
        (c): c is string => typeof c === 'string',
      ),
    ),
  ]
  const field = (
    path: string[],
    label: string,
    fallback: string | undefined,
    withSwatches = false,
  ) => (
    <ColourField
      key={path.join('.')}
      draft={draft}
      mode={mode}
      edit={edit}
      focus={focus}
      path={['mui', 'palette', ...path]}
      label={label}
      base={fallback}
      swatches={withSwatches ? swatches : undefined}
    />
  )
  const ground = colourOf(shown, 'background', 'default')
  const paper = colourOf(shown, 'background', 'paper')

  return (
    <div data-testid="palette-editor">
      {INTENTS.map((intent) => {
        const main = colourOf(shown, intent, 'main')
        return (
          <fieldset key={intent} data-testid={`palette-${intent}`}>
            <legend>{intent[0].toUpperCase() + intent.slice(1)}</legend>
            {field([intent, 'main'], 'Main', main, true)}
            {DERIVED.map((key) => {
              const path = ['mui', 'palette', intent, key] as const
              const derived = !fieldState({ draft, mode, path }).changed
              return (
                <div key={key} style={{ display: 'flex', alignItems: 'center' }}>
                  {field([intent, key], key, colourOf(shown, intent, key))}
                  {derived && <em data-testid={`derived-${intent}-${key}`}>derived</em>}
                </div>
              )
            })}
            <Badge
              label={`${intent}.contrastText on ${intent}.main`}
              fg={colourOf(shown, intent, 'contrastText')}
              bg={main}
            />
          </fieldset>
        )
      })}
      {GROUPS.map((group) => (
        <fieldset key={group.id} data-testid={`palette-${group.id}`}>
          <legend>{group.title}</legend>
          {group.keys.map((key) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center' }}>
              {field([group.id, key], key, colourOf(shown, group.id, key))}
              {group.id === 'text' && (
                <>
                  <Badge
                    label={`text.${key} on background.default`}
                    fg={colourOf(shown, 'text', key)}
                    bg={ground}
                  />
                  <Badge
                    label={`text.${key} on background.paper`}
                    fg={colourOf(shown, 'text', key)}
                    bg={paper}
                  />
                </>
              )}
            </div>
          ))}
        </fieldset>
      ))}
      <fieldset data-testid="palette-divider">
        <legend>Divider</legend>
        {field(['divider'], 'divider', colourOf(shown, 'divider'))}
      </fieldset>
    </div>
  )
}
