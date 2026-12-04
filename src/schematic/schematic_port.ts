import { schematic_length_unit, type SchematicLengthUnit } from "../units"
import { z } from "zod"
import { point, type Point } from "../common"
import { expectTypesMatch } from "src/utils/expect-types-match"
import type { SchematicTextPart } from "./schematic_text_part"
import { schematic_text_part } from "./schematic_text_part"

export interface SchematicPort {
  type: "schematic_port"
  schematic_length_unit?: SchematicLengthUnit
  schematic_port_id: string
  source_port_id: string
  schematic_sheet_id?: string
  schematic_component_id?: string
  /** Owner of an expanded subcircuit interface port; component ownership is omitted. */
  schematic_group_id?: string
  /**
   * Point where the port stem meets the group boundary. Like center, this is a
   * schematic-world point in this record's unit (+X right, +Y up), including group translation.
   * center remains the externally connectable terminal; facing_direction points
   * out of the group. This field does not create an electrical connection.
   */
  boundary_position?: Point
  center: Point
  facing_direction?: "up" | "down" | "left" | "right"
  distance_from_component_edge?: number
  side_of_component?: "top" | "bottom" | "left" | "right"
  true_ccw_index?: number
  pin_number?: number
  /** Pin-number text to draw, e.g. "2,7" for a shared terminal. Defaults to pin_number. */
  display_pin_number?: string
  display_pin_label?: string
  /**
   * Ordered parts of the pin label with per-part styling.
   * For example, `A~{BC}D` is represented as `A`, overlined `BC`, then `D`.
   * Consumers that do not support styled text can use `display_pin_label`.
   */
  display_pin_label_text_parts?: SchematicTextPart[]
  display_pin_label_font_size?: number
  subcircuit_id?: string
  is_connected?: boolean
  is_internal_circuit_port?: boolean
  is_overlapping_internal_circuit_port?: boolean
  has_input_arrow?: boolean
  has_output_arrow?: boolean
  is_drawn_with_inversion_circle?: boolean
}

export const schematic_port = z
  .object({
    type: z.literal("schematic_port"),
    schematic_length_unit: schematic_length_unit.optional(),
    schematic_port_id: z.string(),
    source_port_id: z.string(),
    schematic_sheet_id: z.string().optional(),
    schematic_component_id: z.string().optional(),
    schematic_group_id: z.string().optional(),
    boundary_position: point.optional(),
    center: point,
    facing_direction: z.enum(["up", "down", "left", "right"]).optional(),
    distance_from_component_edge: z.number().optional(),
    side_of_component: z.enum(["top", "bottom", "left", "right"]).optional(),
    true_ccw_index: z.number().optional(),
    pin_number: z.number().optional(),
    display_pin_number: z.string().optional(),
    display_pin_label: z.string().optional(),
    display_pin_label_text_parts: z
      .array(schematic_text_part)
      .min(1)
      .optional(),
    display_pin_label_font_size: z.number().positive().finite().optional(),
    subcircuit_id: z.string().optional(),
    is_connected: z.boolean().optional(),
    is_internal_circuit_port: z.boolean().optional(),
    is_overlapping_internal_circuit_port: z.boolean().optional(),
    has_input_arrow: z.boolean().optional(),
    has_output_arrow: z.boolean().optional(),
    is_drawn_with_inversion_circle: z.boolean().optional(),
  })
  .describe("Defines a port on a schematic component")

export type SchematicPortInput = z.input<typeof schematic_port>
type InferredSchematicPort = z.infer<typeof schematic_port>

expectTypesMatch<SchematicPort, InferredSchematicPort>(true)
