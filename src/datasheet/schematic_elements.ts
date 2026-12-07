import { z } from "zod"
import { schematic_element_schemas } from "../schematic/element_schemas"
import { source_element_schemas } from "../source/element_schemas"

/** Native source and schematic records. IDs are local to the figure. */
export const datasheet_schematic_element = z.union([
  ...source_element_schemas,
  ...schematic_element_schemas,
])
export type DatasheetSchematicElement = z.infer<
  typeof datasheet_schematic_element
>
export type DatasheetSchematicElementInput = z.input<
  typeof datasheet_schematic_element
>
