import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_table = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_table"),
    datasheet_block_table_id: getZodPrefixedIdWithDefault(
      "datasheet_block_table",
    ).pipe(label),
    caption: label.optional(),
    test_conditions: label.optional(),
    columns: z.array(label).min(1),
    widths: z.array(z.number().finite().positive()).optional(),
    min_row_height: z.number().finite().positive().optional(),
    merge_columns: z.array(label).optional(),
    notes: z.array(label).optional(),
  })
  .refine(
    (t) => !t.widths || t.widths.length === t.columns.length,
    "Supply one weight per column",
  )
  .refine(
    (t) =>
      t.merge_columns?.every(
        (col, i, cols) =>
          t.columns.filter((c) => c === col).length === 1 &&
          cols.indexOf(col) === i,
      ) ?? true,
    "Identify a unique column heading once",
  )
  .describe(
    "Table headings and layout. Values are stored in ordered datasheet_block_table_row records.",
  )

export type DatasheetBlockTable = z.infer<typeof datasheet_block_table>
export type DatasheetBlockTableInput = z.input<typeof datasheet_block_table>
