import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_child_fields, datasheet_label as label } from "./common"

export const datasheet_block_table_row = datasheet_child_fields
  .extend({
    type: z.literal("datasheet_block_table_row"),
    datasheet_block_table_row_id: getZodPrefixedIdWithDefault(
      "datasheet_block_table_row",
    ).pipe(label),
    cells: z.array(z.union([z.string(), z.number().finite()])).min(1),
    group_title: label.optional(),
  })
  .describe(
    "One ordered row of cells. An optional group title is printed above this row.",
  )

export type DatasheetBlockTableRow = z.infer<typeof datasheet_block_table_row>
export type DatasheetBlockTableRowInput = z.input<
  typeof datasheet_block_table_row
>
