import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_region = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_region"),
    datasheet_block_region_id: getZodPrefixedIdWithDefault(
      "datasheet_block_region",
    ).pipe(label),
    min_x: z.number().finite().nonnegative().optional(),
    min_y: z.number().finite().nonnegative(),
    width: z.number().finite().positive().optional(),
    height: z.number().finite().positive().optional(),
    framed: z.boolean().optional(),
  })
  .describe(
    "A positioned area in print points, measured from the top left of its page.",
  )

export type DatasheetBlockRegion = z.infer<typeof datasheet_block_region>
export type DatasheetBlockRegionInput = z.input<typeof datasheet_block_region>
