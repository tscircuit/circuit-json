import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_code = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_code"),
    datasheet_block_code_id: getZodPrefixedIdWithDefault(
      "datasheet_block_code",
    ).pipe(label),
    text: z.string().min(1),
  })
  .describe("One code in an authored datasheet.")

export type DatasheetBlockCode = z.infer<typeof datasheet_block_code>
export type DatasheetBlockCodeInput = z.input<typeof datasheet_block_code>
