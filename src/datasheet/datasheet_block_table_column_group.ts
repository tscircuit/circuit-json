import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_child_fields, datasheet_label as label } from "./common"

export const datasheet_block_table_column_group = datasheet_child_fields
  .extend({
    type: z.literal("datasheet_block_table_column_group"),
    datasheet_block_table_column_group_id: getZodPrefixedIdWithDefault(
      "datasheet_block_table_column_group",
    ).pipe(label),
    title: z.string(),
    span: z.number().int().positive(),
  })
  .describe("One table column group in an authored datasheet.")

export type DatasheetBlockTableColumnGroup = z.infer<
  typeof datasheet_block_table_column_group
>
export type DatasheetBlockTableColumnGroupInput = z.input<
  typeof datasheet_block_table_column_group
>
