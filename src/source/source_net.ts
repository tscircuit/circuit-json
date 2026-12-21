import { z } from "zod"
import { expectTypesMatch } from "src/utils/expect-types-match"

const startup = z.object({
  voltage: z.number().finite().positive(),
  available_current: z.number().finite().nonnegative(),
  max_slew_rate: z.number().finite().positive().optional(),
  min_precharge_resistance: z.number().finite().positive().optional(),
})

export const source_net = z.object({
  type: z.literal("source_net"),
  source_net_id: z.string(),
  name: z.string(),
  member_source_group_ids: z.array(z.string()),
  is_power: z.boolean().optional(),
  startup: startup.optional(),
  is_ground: z.boolean().optional(),
  is_digital_signal: z.boolean().optional(),
  is_analog_signal: z.boolean().optional(),
  is_positive_voltage_source: z.boolean().optional(),
  trace_width: z.number().optional(),
  min_trace_clearance: z.number().finite().nonnegative().optional(),
  subcircuit_id: z.string().optional(),
  subcircuit_connectivity_map_key: z.string().optional(),
})

export type SourceNetInput = z.input<typeof source_net>
type InferredSourceNet = z.infer<typeof source_net>

export interface SourceNet {
  type: "source_net"
  source_net_id: string
  name: string
  member_source_group_ids: string[]
  is_power?: boolean
  /** One charging event. Omission means the source budget is unknown. */
  startup?: {
    /** Voltage step in volts, including any pre-bias. */
    voltage: number
    /** Amperes available for charging after concurrent loads. */
    available_current: number
    /** Verified maximum voltage slew on this net in V/s. */
    max_slew_rate?: number
    /** Minimum resistance in ohms of this net's unbypassed charging path. */
    min_precharge_resistance?: number
  }
  is_ground?: boolean
  is_digital_signal?: boolean
  is_analog_signal?: boolean
  is_positive_voltage_source?: boolean
  trace_width?: number
  /**
   * Minimum edge-to-edge clearance in mm from a trace to a different net's
   * trace, pad, or via copper on a shared layer. Use the largest applicable
   * existing minimum or requirement from either net.
   */
  min_trace_clearance?: number
  subcircuit_id?: string
  subcircuit_connectivity_map_key?: string
}

expectTypesMatch<SourceNet, InferredSourceNet>(true)
