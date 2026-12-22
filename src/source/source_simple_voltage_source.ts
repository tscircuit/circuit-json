import {
  type SourceComponentBase,
  source_component_base,
} from "src/source/base/source_component_base"
import { expectTypesMatch } from "src/utils/expect-types-match"
import { z } from "zod"
import { frequency, ms, rotation, voltage } from "../units"

export const source_simple_voltage_source = source_component_base.extend({
  ftype: z.literal("simple_voltage_source"),
  voltage,
  frequency: frequency.optional(),
  peak_to_peak_voltage: voltage.optional(),
  wave_shape: z.enum(["sinewave", "square", "triangle", "sawtooth"]).optional(),
  phase: rotation.optional(),
  duty_cycle: z
    .number()
    .finite("Duty cycle must be a finite number")
    .min(0, "Duty cycle must be non-negative")
    .max(1, "Duty cycle cannot be greater than 1")
    .optional()
    .describe("Duty cycle as a fraction (0 to 1)"),
  pulse_delay: ms.optional(),
  rise_time: ms.optional(),
  fall_time: ms.optional(),
  pulse_width: ms.optional(),
  period: ms.optional(),
})

export type SourceSimpleVoltageSourceInput = z.input<
  typeof source_simple_voltage_source
>
type InferredSourceSimpleVoltageSource = z.infer<
  typeof source_simple_voltage_source
>

/**
 * Defines a simple voltage source component
 */
export interface SourceSimpleVoltageSource extends SourceComponentBase {
  ftype: "simple_voltage_source"
  voltage: number
  frequency?: number
  peak_to_peak_voltage?: number
  wave_shape?: "sinewave" | "square" | "triangle" | "sawtooth"
  phase?: number
  duty_cycle?: number
  pulse_delay?: number // ms
  rise_time?: number // ms
  fall_time?: number // ms
  pulse_width?: number // ms
  period?: number // ms
}

expectTypesMatch<SourceSimpleVoltageSource, InferredSourceSimpleVoltageSource>(
  true,
)
