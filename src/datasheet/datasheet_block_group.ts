import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_block_fields, datasheet_label as label } from "./common"

export const datasheet_block_group = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_group"),
    datasheet_block_group_id: getZodPrefixedIdWithDefault(
      "datasheet_block_group",
    ).pipe(label),
  })
  .describe("A group of ordered blocks in document flow.")

export type DatasheetBlockGroup = z.infer<typeof datasheet_block_group>
export type DatasheetBlockGroupInput = z.input<typeof datasheet_block_group>
