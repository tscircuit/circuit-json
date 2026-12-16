import { z } from "zod"
import {
  source_component_base,
  type SourceComponentBase,
} from "src/source/base/source_component_base"
import { resistance } from "src/units"
import { expectTypesMatch } from "src/utils/expect-types-match"

export const source_simple_potentiometer = source_component_base.extend({
  ftype: z.literal("simple_potentiometer"),
  max_resistance: resistance,
  display_max_resistance: z.string().optional(),
  pin_variant: z.enum(["two_pin", "three_pin"]).optional(),
  sim_wiper_position: z
    .number()
    .min(0)
    .max(1)
    .optional()
    .describe("Normalized wiper position from 0 (pin1) to 1 (pin3)"),
  taper: z.enum(["linear", "log", "antilog"]).optional(),
})

export type SourceSimplePotentiometerInput = z.input<
  typeof source_simple_potentiometer
>
type InferredSourceSimplePotentiometer = z.infer<
  typeof source_simple_potentiometer
>

export interface SourceSimplePotentiometer extends SourceComponentBase {
  ftype: "simple_potentiometer"
  max_resistance: number
  display_max_resistance?: string
  pin_variant?: "two_pin" | "three_pin"
  sim_wiper_position?: number
  taper?: "linear" | "log" | "antilog"
}

expectTypesMatch<SourceSimplePotentiometer, InferredSourceSimplePotentiometer>(
  true,
)
