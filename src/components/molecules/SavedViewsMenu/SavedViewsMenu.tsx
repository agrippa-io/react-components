import React, { useState } from 'react'
import { Button, Divider, ListItemText, Menu, MenuItem } from '@mui/material'

import { uiProps } from '../../atoms/Ui'

export interface SavedView {
  id: string
  name: string
}

export interface SavedViewsMenuProps {
  views: SavedView[]
  /** The applied view, marked in the list. */
  activeId?: string
  onApply: (id: string) => void
  /** Adds a "Save current view" entry. */
  onSave?: () => void
  /** Adds a delete action beside each view. */
  onDelete?: (id: string) => void
  ui?: string
}

/** A menu of saved filter views to apply, save and delete; the host owns the list. */
export function SavedViewsMenu({
  views,
  activeId,
  onApply,
  onSave,
  onDelete,
  ui,
}: SavedViewsMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const close = () => setAnchor(null)
  return (
    <>
      <Button
        size="small"
        aria-haspopup="menu"
        aria-expanded={!!anchor}
        onClick={(e) => setAnchor(e.currentTarget)}
        {...uiProps(ui)}
      >
        Saved views
      </Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={close}>
        {views.length === 0 && (
          <MenuItem disabled>
            <ListItemText>No saved views</ListItemText>
          </MenuItem>
        )}
        {views.map((v) => (
          <MenuItem
            key={v.id}
            selected={v.id === activeId}
            onClick={() => {
              onApply(v.id)
              close()
            }}
          >
            <ListItemText>{v.name}</ListItemText>
            {onDelete && (
              <Button
                size="small"
                color="error"
                aria-label={`Delete ${v.name}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(v.id)
                }}
              >
                Delete
              </Button>
            )}
          </MenuItem>
        ))}
        {onSave && <Divider />}
        {onSave && (
          <MenuItem
            onClick={() => {
              onSave()
              close()
            }}
          >
            Save current view
          </MenuItem>
        )}
      </Menu>
    </>
  )
}
