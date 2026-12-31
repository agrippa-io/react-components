import React from 'react'
import { render, screen } from '@testing-library/react'
import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'

import { ThemeProvider, createTheme } from '@mui/material/styles'
import { MoleculesSheet, OrganismsSheet, PageSheet, SHEETS, sheetTitle } from './sheets'
import { AtomsSheetCanvas } from './sheets'

const theme = createTheme()
theme.tokens = {}

describe('theme sheets', () => {
  it('names the stories Themes/Sheet/<Level> and the shortcuts match', () => {
    expect(sheetTitle('Atoms')).toBe('Themes/Sheet/Atoms')
    expect(SHEETS.map((s) => s.storyId)).toEqual([
      'themes-sheet-atoms--default',
      'themes-sheet-molecules--default',
      'themes-sheet-organisms--default',
      'themes-sheet-page--default',
    ])
  })

  it.each(['Atoms', 'Molecules', 'Organisms', 'Page'])(
    'Sheet%s.story.tsx has the literal title',
    (n) => {
      const src = readFileSync(`${__dirname}/Sheet${n}.story.tsx`, 'utf8')
      expect(src).toContain(`title: '${sheetTitle(n)}'`)
    },
  )

  it.each([
    ['atoms-sheet', AtomsSheetCanvas],
    ['molecules-sheet', MoleculesSheet],
    ['organisms-sheet', OrganismsSheet],
    ['page-sheet', PageSheet],
  ])('draws %s', (testId, Sheet) => {
    render(
      <ThemeProvider theme={theme}>
        <Sheet />
      </ThemeProvider>,
    )
    expect(screen.getByTestId(testId)).toBeTruthy()
  })
})
