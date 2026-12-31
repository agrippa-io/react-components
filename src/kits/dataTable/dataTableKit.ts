import { fail, fieldKit, type KitCtx } from '../kit'

/**
 * Kit for a data table. Ids follow one convention, so the table owner only
 * names the root: `<id>.row` (every body row), `<id>.empty` (the empty state),
 * `<id>.search` (the search box), `<id>.loading` (skeleton rows),
 * `<id>.header.<column>` (a column header, clickable to sort) and
 * `<id>.cell.<row>.<column>` (a cell, rows from 0).
 */
export const dataTableKit = fieldKit({
  name: 'dataTable',
  actions: {
    /** Click a column header (sorts it). */
    sortBy: (ctx: KitCtx, id: string, column: string) => ctx.node(`${id}.header.${column}`).click(),
    /** Type in the search box of a `DataTable`. */
    search: (ctx: KitCtx, id: string, query: string) => ctx.node(`${id}.search`).fill(query),
    /** Click a body cell (the row's link or select target). */
    openCell: (ctx: KitCtx, id: string, row: number, column: string) =>
      ctx.node(`${id}.cell.${row}.${column}`).click(),
  },
  checks: {
    isVisible: async (ctx: KitCtx, id: string) => {
      if (!(await ctx.node(id).isVisible())) fail('dataTable', 'isVisible', id, 'is not visible')
    },
    hasRowCount: async (ctx: KitCtx, id: string, expected: number) => {
      const actual = await ctx.node(`${id}.row`).count()
      if (actual !== expected)
        fail('dataTable', 'hasRowCount', id, `has ${actual} rows, expected ${expected}`)
    },
    isEmpty: async (ctx: KitCtx, id: string) => {
      const rows = await ctx.node(`${id}.row`).count()
      if (rows !== 0) fail('dataTable', 'isEmpty', id, `has ${rows} rows`)
      if (!(await ctx.node(`${id}.empty`).isVisible())) {
        fail('dataTable', 'isEmpty', id, 'shows no empty state')
      }
    },
    isLoading: async (ctx: KitCtx, id: string) => {
      if ((await ctx.node(`${id}.loading`).count()) === 0) {
        fail('dataTable', 'isLoading', id, 'shows no loading rows')
      }
    },
    hasCell: async (ctx: KitCtx, id: string, row: number, column: string, expected: string) => {
      const actual = (await ctx.node(`${id}.cell.${row}.${column}`).text()).trim()
      if (actual !== expected) {
        fail(
          'dataTable',
          'hasCell',
          id,
          `cell ${row}.${column} is "${actual}", expected "${expected}"`,
        )
      }
    },
  },
})
