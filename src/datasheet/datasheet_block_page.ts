import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_page = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_page"),
    datasheet_block_page_id: getZodPrefixedIdWithDefault(
      "datasheet_block_page",
    ).pipe(label),
    paper_size: z.enum(["letter", "a4", "a4_landscape"]).optional(),
    running_title: label.optional(),
  })
  .describe("One page in an authored datasheet.")

export type DatasheetBlockPage = z.infer<typeof datasheet_block_page>
export type DatasheetBlockPageInput = z.input<typeof datasheet_block_page>
