import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_child_fields, datasheet_label as label } from "./common"

export const datasheet_block_list_item = datasheet_child_fields
  .extend({
    type: z.literal("datasheet_block_list_item"),
    datasheet_block_list_item_id: getZodPrefixedIdWithDefault(
      "datasheet_block_list_item",
    ).pipe(label),
    text: label,
    level: z.union([z.literal(0), z.literal(1)]),
  })
  .describe("One list item in an authored datasheet.")

export type DatasheetBlockListItem = z.infer<typeof datasheet_block_list_item>
export type DatasheetBlockListItemInput = z.input<
  typeof datasheet_block_list_item
>
