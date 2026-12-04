import { z } from "zod"
import { point, type Point } from "../common/point"
import {
  distance,
  rotation,
  schematic_length_unit,
  type SchematicLengthUnit,
} from "../units"
import { getZodPrefixedIdWithDefault } from "src/common"
import { expectTypesMatch } from "src/utils/expect-types-match"

/** Draws a styled rectangle on the schematic */
export interface SchematicRect {
  type: "schematic_rect"
  schematic_length_unit?: SchematicLengthUnit
  schematic_rect_id: string
  schematic_sheet_id?: string
  schematic_component_id?: string
  schematic_symbol_id?: string
  center: Point
  width: number
  height: number
  rotation: number
  stroke_width?: number | null
  color: string
  /** Background rectangles are painted behind wires. Omit to use the normal primitive order. */
  layer?: "background" | "foreground"
  is_filled: boolean
  fill_color?: string
  is_dashed: boolean
  subcircuit_id?: string
}

export const schematic_rect = z
  .object({
    type: z.literal("schematic_rect"),
    schematic_length_unit: schematic_length_unit.optional(),
    schematic_rect_id: getZodPrefixedIdWithDefault("schematic_rect"),
    schematic_sheet_id: z.string().optional(),
    schematic_component_id: z.string().optional(),
    schematic_symbol_id: z.string().optional(),
    center: point,
    width: distance,
    height: distance,
    rotation: rotation.default(0),
    stroke_width: distance.nullable().optional(),
    color: z.string().default("#000000"),
    layer: z.enum(["background", "foreground"]).optional(),
    is_filled: z.boolean().default(false),
    fill_color: z.string().optional(),
    is_dashed: z.boolean().default(false),
    subcircuit_id: z.string().optional(),
  })
  .describe("Draws a styled rectangle on the schematic")

export type SchematicRectInput = z.input<typeof schematic_rect>
type InferredSchematicRect = z.infer<typeof schematic_rect>

expectTypesMatch<SchematicRect, InferredSchematicRect>(true)
