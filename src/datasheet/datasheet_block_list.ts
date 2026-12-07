import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_list = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_list"),
    datasheet_block_list_id: getZodPrefixedIdWithDefault(
      "datasheet_block_list",
    ).pipe(label),
    ordered: z.boolean(),
  })
  .describe("One list in an authored datasheet.")

export type DatasheetBlockList = z.infer<typeof datasheet_block_list>
export type DatasheetBlockListInput = z.input<typeof datasheet_block_list>
