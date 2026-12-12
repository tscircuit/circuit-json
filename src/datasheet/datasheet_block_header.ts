import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_header = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_header"),
    datasheet_block_header_id: getZodPrefixedIdWithDefault(
      "datasheet_block_header",
    ).pipe(label),
    title: label,
  })
  .describe("One header in an authored datasheet.")

export type DatasheetBlockHeader = z.infer<typeof datasheet_block_header>
export type DatasheetBlockHeaderInput = z.input<typeof datasheet_block_header>
