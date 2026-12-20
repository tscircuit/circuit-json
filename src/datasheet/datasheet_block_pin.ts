import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_child_fields, datasheet_label as label } from "./common"

export const datasheet_block_pin = datasheet_child_fields
  .extend({
    type: z.literal("datasheet_block_pin"),
    datasheet_block_pin_id: getZodPrefixedIdWithDefault(
      "datasheet_block_pin",
    ).pipe(label),
    pin_number: z.number().int().positive(),
    pin_name: label,
    electrical_type: label,
    description: label,
  })
  .describe("One pin in an authored datasheet.")

export type DatasheetBlockPin = z.infer<typeof datasheet_block_pin>
export type DatasheetBlockPinInput = z.input<typeof datasheet_block_pin>
