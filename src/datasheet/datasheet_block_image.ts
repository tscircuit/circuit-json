import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import {
  datasheet_block_fields,
  datasheet_label as label,
  datasheet_figure_fields,
} from "./common"

export const datasheet_block_image = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_image"),
    datasheet_block_image_id: getZodPrefixedIdWithDefault(
      "datasheet_block_image",
    ).pipe(label),
    ...datasheet_figure_fields,
    src: label,
  })
  .describe("One image in an authored datasheet.")

export type DatasheetBlockImage = z.infer<typeof datasheet_block_image>
export type DatasheetBlockImageInput = z.input<typeof datasheet_block_image>
