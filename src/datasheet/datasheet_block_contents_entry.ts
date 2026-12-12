import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_child_fields, datasheet_label as label } from "./common"

export const datasheet_block_contents_entry = datasheet_child_fields
  .extend({
    type: z.literal("datasheet_block_contents_entry"),
    datasheet_block_contents_entry_id: getZodPrefixedIdWithDefault(
      "datasheet_block_contents_entry",
    ).pipe(label),
    target_datasheet_block_id: label,
    title: label,
    level: z.number().int().min(1).max(5),
    number: label.optional(),
  })
  .describe("One contents entry in an authored datasheet.")

export type DatasheetBlockContentsEntry = z.infer<
  typeof datasheet_block_contents_entry
>
export type DatasheetBlockContentsEntryInput = z.input<
  typeof datasheet_block_contents_entry
>
