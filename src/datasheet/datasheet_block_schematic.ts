import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "../common"
import {
  datasheet_block_fields,
  datasheet_label as label,
  datasheet_figure_fields,
} from "./common"

export const datasheet_block_schematic = datasheet_block_fields
  .extend({
    type: z.literal("datasheet_block_schematic"),
    datasheet_block_schematic_id: getZodPrefixedIdWithDefault(
      "datasheet_block_schematic",
    ).pipe(label),
    ...datasheet_figure_fields,
    aspect_ratio: z.number().finite().positive().optional(),
    viewport_min_x: z.number().finite().optional(),
    viewport_min_y: z.number().finite().optional(),
    viewport_max_x: z.number().finite().optional(),
    viewport_max_y: z.number().finite().optional(),
    label_weight: z.enum(["normal", "bold"]).optional(),
  })
  .refine((s) => {
    const bounds = [
      s.viewport_min_x,
      s.viewport_min_y,
      s.viewport_max_x,
      s.viewport_max_y,
    ]
    return (
      bounds.every((v) => v === undefined) ||
      (s.viewport_min_x !== undefined &&
        s.viewport_min_y !== undefined &&
        s.viewport_max_x !== undefined &&
        s.viewport_max_y !== undefined &&
        s.viewport_min_x < s.viewport_max_x &&
        s.viewport_min_y < s.viewport_max_y)
    )
  }, "Supply four increasing viewport bounds")
  .describe(
    "A native schematic figure. Its source and schematic records are carried by individual datasheet_block_schematic_element children.",
  )

export type DatasheetBlockSchematic = z.infer<typeof datasheet_block_schematic>
export type DatasheetBlockSchematicInput = z.input<
  typeof datasheet_block_schematic
>
