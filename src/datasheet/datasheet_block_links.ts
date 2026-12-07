import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_links = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_links"),
    datasheet_block_links_id: getZodPrefixedIdWithDefault(
      "datasheet_block_links",
    ).pipe(label),
  })
  .describe("One links in an authored datasheet.")

export type DatasheetBlockLinks = z.infer<typeof datasheet_block_links>
export type DatasheetBlockLinksInput = z.input<typeof datasheet_block_links>
