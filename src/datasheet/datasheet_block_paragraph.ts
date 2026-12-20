import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_paragraph = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_paragraph"),
    datasheet_block_paragraph_id: getZodPrefixedIdWithDefault(
      "datasheet_block_paragraph",
    ).pipe(label),
    tone: z.enum(["body", "note"]),
  })
  .describe("One paragraph in an authored datasheet.")

export type DatasheetBlockParagraph = z.infer<typeof datasheet_block_paragraph>
export type DatasheetBlockParagraphInput = z.input<
  typeof datasheet_block_paragraph
>
