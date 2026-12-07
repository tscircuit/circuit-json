import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import {
  datasheet_child_fields,
  datasheet_label as label,
  datasheet_web_url,
} from "./common"

export const datasheet_block_link = datasheet_child_fields
  .extend({
    type: z.literal("datasheet_block_link"),
    datasheet_block_link_id: getZodPrefixedIdWithDefault(
      "datasheet_block_link",
    ).pipe(label),
    text: label,
    href: datasheet_web_url,
  })
  .describe("One link in an authored datasheet.")

export type DatasheetBlockLink = z.infer<typeof datasheet_block_link>
export type DatasheetBlockLinkInput = z.input<typeof datasheet_block_link>
