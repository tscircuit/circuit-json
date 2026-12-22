import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "src/common"
import { expectTypesMatch } from "src/utils/expect-types-match"

const chargingPath = z.object({
  input_source_net_id: z.string().optional(),
  output_source_net_id: z.string().optional(),
  switch_source_component_id: z.string().optional(),
  setting_source_component_id: z.string().optional(),
  capacitor_source_component_ids: z.array(z.string()).min(1),
  capacitance: z.number().finite().positive(),
  nominal_voltage: z.number().finite().positive().optional(),
  max_charging_current: z.number().finite().nonnegative().optional(),
  nominal_current_limit: z.number().finite().positive().optional(),
  estimated_charging_current: z.number().finite().positive().optional(),
  minimum_charge_time: z.number().finite().positive().optional(),
})

/** One independent charging event. Units are F, V, A and seconds. */
export interface PowerInrushPath {
  input_source_net_id?: string
  output_source_net_id?: string
  switch_source_component_id?: string
  setting_source_component_id?: string
  capacitor_source_component_ids: string[]
  capacitance: number
  nominal_voltage?: number
  max_charging_current?: number
  /** A switch setting, not a measured current or guaranteed transient bound. */
  nominal_current_limit?: number
  estimated_charging_current?: number
  minimum_charge_time?: number
}

export const source_power_inrush_warning = z.object({
  type: z.literal("source_power_inrush_warning"),
  source_power_inrush_warning_id: getZodPrefixedIdWithDefault(
    "source_power_inrush_warning",
  ),
  warning_type: z
    .literal("source_power_inrush_warning")
    .default("source_power_inrush_warning"),
  message: z.string(),
  paths: z.array(chargingPath).min(1),
  subcircuit_id: z.string().optional(),
})

/** Possible excessive inrush at switch-on, with or without a declared current budget. */
export interface SourcePowerInrushWarning {
  type: "source_power_inrush_warning"
  source_power_inrush_warning_id: string
  warning_type: "source_power_inrush_warning"
  message: string
  paths: PowerInrushPath[]
  subcircuit_id?: string
}
export type SourcePowerInrushWarningInput = z.input<
  typeof source_power_inrush_warning
>
expectTypesMatch<
  SourcePowerInrushWarning,
  z.infer<typeof source_power_inrush_warning>
>(true)
