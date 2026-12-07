import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_columns = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_columns"),
    datasheet_block_columns_id: getZodPrefixedIdWithDefault(
      "datasheet_block_columns",
    ).pipe(label),
  })
  .describe("Two ordered child blocks laid out side by side.")

export type DatasheetBlockColumns = z.infer<typeof datasheet_block_columns>
export type DatasheetBlockColumnsInput = z.input<typeof datasheet_block_columns>
