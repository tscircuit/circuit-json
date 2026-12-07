import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_contents = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_contents"),
    datasheet_block_contents_id: getZodPrefixedIdWithDefault(
      "datasheet_block_contents",
    ).pipe(label),
    start: z.enum(["flow", "page"]).optional(),
  })
  .describe("One contents in an authored datasheet.")

export type DatasheetBlockContents = z.infer<typeof datasheet_block_contents>
export type DatasheetBlockContentsInput = z.input<
  typeof datasheet_block_contents
>
