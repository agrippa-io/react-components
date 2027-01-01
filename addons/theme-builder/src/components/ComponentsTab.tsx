import React, { useMemo, useRef, useState } from 'react'
import { createDesignTheme, getThemeDefinition } from '../../../../src/theme'
import type { JsonValue } from '../../../../src/theme/definition'
import { FieldFrame, fieldState, writeField } from '../fields'
import type { FieldProps } from '../fields'
import { getValue, resetValue, resolveDraft, setValue } from '../draft'
import type { EditorProps, EditorTab } from '../Panel'
import { COMPONENTS, findComponent } from './propTable'
import type { PropSpec } from './propTable'
import { completionsFor, parseSlotJson } from './slotJson'
import type { SlotField, SlotIssue } from './slotJson'

const PropControl = ({ spec, ...field }: FieldProps & { spec: PropSpec }) => {
  const { value } = fieldState(field)
  const k = spec.kind
  const label = field.label
  return (
    <FieldFrame {...field}>
      {k.type === 'select' ? (
        <select
          aria-label={label}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) =>
            e.target.value === ''
              ? field.edit((d) => resetValue(d, field.mode, field.path))
              : writeField(field, e.target.value)
          }
        >
          <option value="">(default)</option>
          {k.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : k.type === 'boolean' ? (
        <input
          type="checkbox"
          aria-label={label}
          checked={value === true}
          onChange={(e) => writeField(field, e.target.checked)}
        />
      ) : k.type === 'number' ? (
        <input
          type="number"
          aria-label={label}
          step={k.step}
          value={typeof value === 'number' ? value : ''}
          onChange={(e) => e.target.value !== '' && writeField(field, Number(e.target.value))}
        />
      ) : (
        <input
          type="text"
          aria-label={label}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => writeField(field, e.target.value)}
        />
      )}
    </FieldFrame>
  )
}

const JsonSlot = ({
  props,
  component,
  field,
  completions,
}: {
  props: EditorProps
  component: string
  field: SlotField
  completions: { value: string; reference: string }[]
}) => {
  const { draft, mode, edit } = props
  const path = ['mui', 'components', component, field]
  const stored = getValue(draft, mode, path)
  const empty = field === 'variants' ? '[]' : '{}'
  const printed = stored === undefined ? empty : JSON.stringify(stored, null, 2)
  const [text, setText] = useState(printed)
  const [issues, setIssues] = useState<SlotIssue[]>([])
  const shown = useRef(printed)
  const id = `${component}-${field}`
  // The draft changed elsewhere (undo, another component): show it.
  if (printed !== shown.current) {
    shown.current = printed
    setText(printed)
    setIssues([])
  }

  const change = (next: string) => {
    setText(next)
    const result = parseSlotJson(next, field, component)
    if (!result.ok) return setIssues(result.issues)
    setIssues([])
    const v: JsonValue = result.value
    const blank =
      field === 'variants' ? (v as unknown[]).length === 0 : Object.keys(v as object).length === 0
    shown.current = blank ? empty : JSON.stringify(v, null, 2)
    edit((d) => (blank ? resetValue(d, mode, path) : setValue(d, mode, path, v)))
  }

  const area = useRef<HTMLTextAreaElement>(null)
  // Put a resolved theme value, quoted, at the caret (or the end).
  const insert = (value: string) => {
    const at = area.current!.selectionStart
    change(`${text.slice(0, at)}${JSON.stringify(value)}${text.slice(at)}`)
  }
  // Or the theme reference, `{palette.primary.main}`: follows the theme when it changes.
  const insertReference = (reference: string) => insert(`{${reference}}`)

  return (
    <div data-testid={`slot-${id}`}>
      <label>
        {field}
        <textarea
          ref={area}
          aria-label={`${component} ${field}`}
          aria-invalid={issues.length > 0}
          spellCheck={false}
          rows={8}
          style={{ width: '100%', fontFamily: 'monospace' }}
          value={text}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      {issues.length > 0 && (
        <ul role="alert" aria-label={`${field} problems`}>
          {issues.map((i, n) => (
            <li key={n}>
              <code>{i.path}</code>: {i.message}
            </li>
          ))}
        </ul>
      )}
      <details>
        <summary>Theme values to use</summary>
        <ul>
          {completions.map((c) => (
            <li key={c.reference}>
              <code>{c.reference}</code> = <code>{c.value}</code>{' '}
              <button
                type="button"
                aria-label={`Insert ${c.reference}`}
                onClick={() => insert(c.value)}
              >
                Insert
              </button>{' '}
              <button
                type="button"
                aria-label={`Insert reference ${c.reference}`}
                onClick={() => insertReference(c.reference)}
              >
                Insert reference
              </button>
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}

/** The Components tab: pick a MUI component, set its defaultProps, edit styleOverrides and variants as JSON. */
export const ComponentsView = (props: EditorProps) => {
  const { draft, mode, edit } = props
  const [key, setKey] = useState(COMPONENTS[0].key)
  const spec = findComponent(key)!
  const completions = useMemo(() => {
    try {
      const theme = createDesignTheme(resolveDraft(draft), mode, { resolve: getThemeDefinition })
      return completionsFor(theme)
    } catch {
      return []
    }
  }, [draft, mode])

  return (
    <div data-testid="theme-builder-components">
      <label>
        Component{' '}
        <select aria-label="Component" value={key} onChange={(e) => setKey(e.target.value)}>
          {COMPONENTS.map((c) => (
            <option key={c.key} value={c.key}>
              {c.key.replace(/^Mui/, '')}
            </option>
          ))}
        </select>
      </label>
      <h4>Default props</h4>
      {spec.props.map((p) => (
        <PropControl
          key={`${key}.${p.name}`}
          spec={p}
          draft={draft}
          mode={mode}
          edit={edit}
          path={['mui', 'components', key, 'defaultProps', p.name]}
          label={p.name}
        />
      ))}
      <h4>Style overrides (slots: {spec.slots.join(', ')})</h4>
      <JsonSlot
        key={`${key}-so`}
        props={props}
        component={key}
        field="styleOverrides"
        completions={completions}
      />
      <h4>Variants</h4>
      <JsonSlot
        key={`${key}-v`}
        props={props}
        component={key}
        field="variants"
        completions={completions}
      />
    </div>
  )
}

export const componentsTab: EditorTab = {
  id: 'components',
  title: 'Components',
  render: (props) => <ComponentsView {...props} />,
}
