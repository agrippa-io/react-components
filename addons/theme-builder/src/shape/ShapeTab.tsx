import React, { useMemo } from 'react'
import { createDesignTheme, getDesignTheme, getThemeDefinition } from '../../../../src/theme'
import { getValue, resetValue, resolveDraft, setValue } from '../draft'
import type { Draft, Mode } from '../draft'
import { NumberField } from '../fields'
import type { EditorProps, EditorTab } from '../Panel'
import { SHADOWS_PATH, SHAPE_GROUPS, withShadow } from './shape'

/** The theme the draft builds (the story decorator builds the same one). */
const useBuilt = (draft: Draft, mode: Mode): any =>
  useMemo(
    () => createDesignTheme(resolveDraft(draft), mode, { resolve: getThemeDefinition }),
    [draft, mode],
  )

/** The Shape and spacing tab: radius, spacing unit, breakpoints, z-index, shadows and the layout tokens. */
export const ShapeView = ({ draft, mode, edit }: EditorProps) => {
  const base: any = useMemo(() => getDesignTheme(draft.base, mode), [draft.base, mode])
  const built = useBuilt(draft, mode)
  const shadows: string[] = [...built.shadows]
  const patched = getValue(draft, mode, SHADOWS_PATH) !== undefined

  return (
    <div data-testid="theme-builder-shape">
      {SHAPE_GROUPS.map((group) => (
        <fieldset key={group.title}>
          <legend>{group.title}</legend>
          {group.fields.map((f) => (
            <NumberField
              key={f.path.join('.')}
              draft={draft}
              mode={mode}
              edit={edit}
              path={f.path}
              label={f.label}
              base={f.read(base)}
              units={f.units}
              step={f.step}
            />
          ))}
        </fieldset>
      ))}
      <fieldset>
        <legend>Shadows</legend>
        {patched && (
          <button type="button" onClick={() => edit((d) => resetValue(d, mode, SHADOWS_PATH))}>
            Reset shadows
          </button>
        )}
        {shadows.map((s, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, padding: '2px 0' }}>
            <span style={{ minWidth: 80 }}>Elevation {i}</span>
            <input
              type="text"
              aria-label={`Shadow ${i}`}
              value={s}
              onChange={(e) =>
                edit((d) => setValue(d, mode, SHADOWS_PATH, withShadow(shadows, i, e.target.value)))
              }
            />
            <span aria-hidden style={{ width: 28, height: 18, background: '#fff', boxShadow: s }} />
          </div>
        ))}
      </fieldset>
    </div>
  )
}

export const shapeTab: EditorTab = {
  id: 'shape',
  title: 'Shape and spacing',
  render: (props) => <ShapeView {...props} />,
}
