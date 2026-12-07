import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import { datasheet_child_fields, datasheet_label as label } from "./common"
import { datasheet_schematic_element } from "./schematic_elements"

export const datasheet_block_schematic_element = datasheet_child_fields
  .extend({
    type: z.literal("datasheet_block_schematic_element"),
    datasheet_block_schematic_element_id: getZodPrefixedIdWithDefault(
      "datasheet_block_schematic_element",
    ).pipe(label),
    element: datasheet_schematic_element,
  })
  .describe(
    "One native source or schematic record in a figure. Native IDs are local to that figure.",
  )

export type DatasheetBlockSchematicElement = z.infer<
  typeof datasheet_block_schematic_element
>
export type DatasheetBlockSchematicElementInput = z.input<
  typeof datasheet_block_schematic_element
>
