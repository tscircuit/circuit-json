import { z } from "zod"
import { expectTypesMatch } from "../../utils/expect-types-match"
import { datasheet_label as label } from "../common"

export interface DatasheetTable {
  kind: "table"
  caption?: string
  test_conditions?: string
  columns: string[]
  rows: (string | number)[][]
  widths?: number[]
  min_row_height?: number
  merge_columns?: string[]
  groups?: { title: string; span: number }[]
  row_groups?: { start: number; title: string }[]
  notes?: string[]
}

const finite = z.number().finite()
const positive = finite.positive()
const index = z.number().int().nonnegative()

export const datasheet_table = z
  .object({
    kind: z.literal("table"),
    caption: label.optional(),
    test_conditions: label.optional(),
    columns: z.array(label).min(1),
    rows: z.array(z.array(z.union([z.string(), finite]))).min(1),
    widths: z.array(positive).optional(),
    min_row_height: positive.optional(),
    merge_columns: z.array(label).optional(),
    groups: z
      .array(z.object({ title: z.string(), span: z.number().int().positive() }))
      .optional(),
    row_groups: z.array(z.object({ start: index, title: label })).optional(),
    notes: z.array(label).optional(),
  })
  .superRefine((t, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message })
    t.rows.forEach((row, i) => {
      if (row.length !== t.columns.length)
        issue(["rows", i], "Supply one cell per column")
    })
    if (t.widths && t.widths.length !== t.columns.length)
      issue(["widths"], "Supply one weight per column")
    if (
      t.groups &&
      t.groups.reduce((sum, g) => sum + g.span, 0) !== t.columns.length
    )
      issue(["groups"], "Header spans must cover the columns")
    t.row_groups?.forEach((g, i, groups) => {
      if (
        g.start >= t.rows.length ||
        (i > 0 && g.start <= groups[i - 1]!.start)
      )
        issue(
          ["row_groups", i],
          "Row group starts must increase within the table",
        )
    })
    t.merge_columns?.forEach((col, i, cols) => {
      if (
        t.columns.filter((c) => c === col).length !== 1 ||
        cols.indexOf(col) !== i
      )
        issue(["merge_columns", i], "Identify a unique column heading once")
    })
  })

expectTypesMatch<DatasheetTable, z.infer<typeof datasheet_table>>(true)
