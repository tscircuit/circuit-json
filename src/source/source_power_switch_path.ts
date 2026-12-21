import { z } from "zod"
import { getZodPrefixedIdWithDefault } from "src/common"
import { expectTypesMatch } from "src/utils/expect-types-match"

const portId = z.string().min(1)

export const source_power_switch_path = z
  .object({
    type: z.literal("source_power_switch_path"),
    source_power_switch_path_id: getZodPrefixedIdWithDefault(
      "source_power_switch_path",
    ),
    source_component_id: z.string().min(1),
    input_source_port_ids: z.array(portId).min(1),
    output_source_port_ids: z.array(portId).min(1),
    enable_source_port_id: portId.optional(),
    ground_source_port_id: portId.optional(),
    nominal_current_limit: z.number().finite().positive().optional(),
    max_slew_rate: z.number().finite().positive().optional(),
    subcircuit_id: z.string().optional(),
  })
  .refine((path) => {
    const ports = [
      ...path.input_source_port_ids,
      ...path.output_source_port_ids,
    ]
    if (path.enable_source_port_id) ports.push(path.enable_source_port_id)
    if (path.ground_source_port_id) ports.push(path.ground_source_port_id)
    return new Set(ports).size === ports.length
  }, "Each port may occur only once within a power switch path")
  .describe(
    "One switched power channel whose input and output remain separate nets",
  )

export type SourcePowerSwitchPathInput = z.input<
  typeof source_power_switch_path
>
type InferredSourcePowerSwitchPath = z.infer<typeof source_power_switch_path>

/** One switched power channel whose input and output remain separate nets. */
export interface SourcePowerSwitchPath {
  type: "source_power_switch_path"
  source_power_switch_path_id: string
  /** All referenced ports belong to this component. */
  source_component_id: string
  /** Parallel supply pins on one rail. Channels may share these pins. */
  input_source_port_ids: string[]
  /** Parallel load pins on the same switched output rail. */
  output_source_port_ids: string[]
  enable_source_port_id?: string
  ground_source_port_id?: string
  /** Configured current limit in amperes. Actual charging current can differ. */
  nominal_current_limit?: number
  /** Maximum output voltage rise rate during turn-on in volts per second. */
  max_slew_rate?: number
  subcircuit_id?: string
}

expectTypesMatch<SourcePowerSwitchPath, InferredSourcePowerSwitchPath>(true)
