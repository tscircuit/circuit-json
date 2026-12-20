import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_pinout = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_pinout"),
    datasheet_block_pinout_id: getZodPrefixedIdWithDefault(
      "datasheet_block_pinout",
    ).pipe(label),
    caption: label,
    view: z.enum(["top", "bottom"]),
    outline: z.enum(["dip", "small_outline"]).optional(),
    package_labels: z.array(label).min(1).optional(),
    show_table: z.boolean(),
  })
  .describe("One pinout in an authored datasheet.")

export type DatasheetBlockPinout = z.infer<typeof datasheet_block_pinout>
export type DatasheetBlockPinoutInput = z.input<typeof datasheet_block_pinout>
